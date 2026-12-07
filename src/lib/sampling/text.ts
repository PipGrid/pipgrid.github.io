import { createGrid, inBounds, type Grid } from '../grid.ts';
import { GLYPH_H, GLYPH_W, glyphRows } from '../font5x7.ts';
import { TextFont, Dither, ImageChannel } from '../types.ts';
import { sampleRaster, type Raster } from './raster.ts';

export interface TextOptions {
  font: TextFont;
  weight: number;
  italic: boolean;
  /** Matrix font: extra columns between glyphs. Vector fonts: em fraction. */
  tracking: number;
  /** Matrix font: extra rows between lines. Vector fonts: line height multiplier offset. */
  leading: number;
  /** Coverage needed for a cell to switch on (vector fonts only). */
  threshold: number;
  /** Integer upscale for the matrix font. 0 = largest that fits. */
  scale: number;
}

export const DEFAULT_TEXT: TextOptions = {
  font: TextFont.Matrix,
  weight: 700,
  italic: false,
  tracking: 1,
  leading: 1,
  threshold: 0.45,
  scale: 0,
};

const FAMILIES: Record<Exclude<TextFont, 'matrix'>, string> = {
  sans: 'ui-sans-serif, system-ui, "Helvetica Neue", Arial, sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  serif: 'ui-serif, Georgia, "Times New Roman", serif',
};

const splitLines = (text: string): string[] => {
  const lines = text.replace(/\r/g, '').split('\n');
  while (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines;
};

/** Pixel-perfect text using the built-in 5x7 font, centered and scaled by whole cells. */
export function matrixText(text: string, cols: number, rows: number, opts: Pick<TextOptions, 'tracking' | 'leading' | 'scale'>): Grid {
  const g = createGrid(cols, rows);
  const lines = splitLines(text);
  const track = Math.max(0, Math.round(opts.tracking));
  const lead = Math.max(0, Math.round(opts.leading));
  const lineW = (l: string) => (l.length ? l.length * GLYPH_W + (l.length - 1) * track : 0);
  const blockW = Math.max(1, ...lines.map(lineW));
  const blockH = lines.length * GLYPH_H + (lines.length - 1) * lead;
  const fit = Math.max(1, Math.floor(Math.min(g.cols / blockW, g.rows / blockH)));
  const s = opts.scale > 0 ? Math.round(opts.scale) : fit;
  const oy = Math.floor((g.rows - blockH * s) / 2);

  lines.forEach((line, li) => {
    const ox = Math.floor((g.cols - lineW(line) * s) / 2);
    const top = oy + li * (GLYPH_H + lead) * s;
    [...line].forEach((ch, ci) => {
      const rowsBits = glyphRows(ch);
      const left = ox + ci * (GLYPH_W + track) * s;
      for (let gy = 0; gy < GLYPH_H; gy++) {
        for (let gx = 0; gx < GLYPH_W; gx++) {
          if (!((rowsBits[gy] >> (GLYPH_W - 1 - gx)) & 1)) continue;
          for (let sy = 0; sy < s; sy++) {
            for (let sx = 0; sx < s; sx++) {
              const x = left + gx * s + sx;
              const y = top + gy * s + sy;
              if (inBounds(g, x, y)) g.on[y * g.cols + x] = 1;
            }
          }
        }
      }
    });
  });
  return g;
}

/**
 * Vector font path (browser only): render big, crop to the ink bounding box,
 * then fit that box into the grid and area-sample coverage.
 */
export function vectorText(text: string, cols: number, rows: number, opts: TextOptions): Grid {
  const font = opts.font === TextFont.Matrix ? TextFont.Sans : opts.font;
  const lines = splitLines(text);
  const size = 160;
  const lineH = size * (1.05 + opts.leading * 0.1);
  const fontStr = `${opts.italic ? 'italic ' : ''}${opts.weight} ${size}px ${FAMILIES[font]}`;
  const trackPx = opts.tracking * 0.05 * size;

  const measure = document.createElement('canvas').getContext('2d')!;
  measure.font = fontStr;
  const widthOf = (l: string) =>
    [...l].reduce((w, ch) => w + measure.measureText(ch).width, 0) + Math.max(0, [...l].length - 1) * trackPx;
  const maxW = Math.max(1, ...lines.map(widthOf));

  const pad = size;
  const big = document.createElement('canvas');
  big.width = Math.ceil(maxW + pad * 2);
  big.height = Math.ceil(lines.length * lineH + pad * 2);
  const ctx = big.getContext('2d', { willReadFrequently: true })!;
  ctx.font = fontStr;
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  lines.forEach((line, li) => {
    let x = pad + (maxW - widthOf(line)) / 2;
    const y = pad + li * lineH + size * 0.8;
    for (const ch of line) {
      ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width + trackPx;
    }
  });

  const full = ctx.getImageData(0, 0, big.width, big.height);
  const box = inkBounds(full);
  if (!box) return createGrid(cols, rows);

  // Fit the ink box into the grid (contain), sampling at 8 px per cell.
  const S = 8;
  const out = document.createElement('canvas');
  out.width = cols * S;
  out.height = rows * S;
  const octx = out.getContext('2d', { willReadFrequently: true })!;
  const k = Math.min(out.width / box.w, out.height / box.h);
  const dw = box.w * k;
  const dh = box.h * k;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(big, box.x, box.y, box.w, box.h, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
  const raster = octx.getImageData(0, 0, out.width, out.height);
  return sampleRaster(raster, cols, rows, {
    channel: ImageChannel.Alpha,
    invert: false,
    contrast: 1,
    brightness: 0,
    threshold: opts.threshold,
    dither: Dither.None,
  });
}

export function inkBounds(r: Raster): { x: number; y: number; w: number; h: number } | null {
  let minX = r.width;
  let minY = r.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < r.height; y++) {
    for (let x = 0; x < r.width; x++) {
      if (r.data[(y * r.width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

export function textToGrid(text: string, cols: number, rows: number, opts: TextOptions): Grid {
  return opts.font === TextFont.Matrix ? matrixText(text, cols, rows, opts) : vectorText(text, cols, rows, opts);
}
