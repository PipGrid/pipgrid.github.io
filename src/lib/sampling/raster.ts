import { createGrid, type Grid } from '../grid.ts';
import { clamp01, lightness, packRgb } from '../color.ts';
import { Dither, ImageChannel } from '../types.ts';

/** Minimal ImageData shape, so this module stays testable outside the browser. */
export interface Raster {
  width: number;
  height: number;
  data: Uint8ClampedArray | Uint8Array;
}

export interface SampleOptions {
  channel: ImageChannel;
  /** Treat light pixels as ink instead of dark ones. */
  invert: boolean;
  /** Multiplier around mid grey. 1 = unchanged. */
  contrast: number;
  /** Offset added to the ink value, -0.5..0.5. */
  brightness: number;
  /** Cells whose ink value is >= threshold become active. 0..1 */
  threshold: number;
  dither: Dither;
}

export const DEFAULT_SAMPLE: SampleOptions = {
  channel: ImageChannel.Luminance,
  invert: false,
  contrast: 1.2,
  brightness: 0,
  threshold: 0.5,
  dither: Dither.None,
};

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/**
 * Area-averages a raster into `cols x rows` cells. Transparent pixels never carry ink,
 * so logos with alpha sample cleanly regardless of their color.
 */
export function sampleRaster(src: Raster, cols: number, rows: number, opts: SampleOptions): Grid {
  const g = createGrid(cols, rows);
  const { width: W, height: H, data } = src;
  const values = new Float32Array(g.cols * g.rows);

  for (let cy = 0; cy < g.rows; cy++) {
    const y0 = Math.floor((cy * H) / g.rows);
    const y1 = Math.max(y0 + 1, Math.floor(((cy + 1) * H) / g.rows));
    for (let cx = 0; cx < g.cols; cx++) {
      const x0 = Math.floor((cx * W) / g.cols);
      const x1 = Math.max(x0 + 1, Math.floor(((cx + 1) * W) / g.cols));
      let sa = 0;
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let n = 0;
      for (let y = y0; y < y1 && y < H; y++) {
        for (let x = x0; x < x1 && x < W; x++) {
          const p = (y * W + x) * 4;
          const a = data[p + 3] / 255;
          sa += a;
          sr += data[p] * a;
          sg += data[p + 1] * a;
          sb += data[p + 2] * a;
          n++;
        }
      }
      const i = cy * g.cols + cx;
      const alpha = n ? sa / n : 0;
      const r = sa ? sr / sa : 0;
      const gg = sa ? sg / sa : 0;
      const b = sa ? sb / sa : 0;
      g.rgb[i] = packRgb(Math.round(r), Math.round(gg), Math.round(b));

      let v: number;
      if (opts.channel === ImageChannel.Alpha) {
        v = opts.invert ? 1 - alpha : alpha;
      } else {
        const L = lightness(r, gg, b);
        v = (opts.invert ? L : 1 - L) * alpha;
      }
      v = clamp01((v - 0.5) * opts.contrast + 0.5 + opts.brightness);
      values[i] = v;
    }
  }

  applyThreshold(g, values, opts);
  return g;
}

/** Converts continuous ink values into active cells plus tone. */
export function applyThreshold(g: Grid, values: Float32Array, opts: Pick<SampleOptions, 'threshold' | 'dither'>): void {
  const t = clamp01(opts.threshold);
  if (opts.dither === Dither.FloydSteinberg) {
    const buf = values.slice();
    for (let y = 0; y < g.rows; y++) {
      for (let x = 0; x < g.cols; x++) {
        const i = y * g.cols + x;
        const old = buf[i];
        const on = old >= t ? 1 : 0;
        const err = old - on;
        g.on[i] = on;
        g.tone[i] = 255;
        if (x + 1 < g.cols) buf[i + 1] += (err * 7) / 16;
        if (y + 1 < g.rows) {
          if (x > 0) buf[i + g.cols - 1] += (err * 3) / 16;
          buf[i + g.cols] += (err * 5) / 16;
          if (x + 1 < g.cols) buf[i + g.cols + 1] += err / 16;
        }
      }
    }
    return;
  }
  if (opts.dither === Dither.Bayer) {
    const shift = t - 0.5;
    for (let y = 0; y < g.rows; y++) {
      for (let x = 0; x < g.cols; x++) {
        const i = y * g.cols + x;
        g.on[i] = values[i] > BAYER4[(y % 4) * 4 + (x % 4)] + shift ? 1 : 0;
        g.tone[i] = 255;
      }
    }
    return;
  }
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    g.on[i] = v >= t && v > 0 ? 1 : 0;
    g.tone[i] = Math.max(1, Math.round(v * 255));
  }
}
