import type { Grid } from '../grid.ts';
import { cellColor } from '../color.ts';
import { formatAspect, Shape, type Style } from '../types.ts';
import { findRuns } from './pills.ts';

/** One grid cell spans UNIT user units in the exported SVG. Keeps coordinates short and readable. */
export const UNIT = 10;

export type Prim =
  | { t: 'rect'; x: number; y: number; w: number; h: number; rx: number }
  | { t: 'circle'; cx: number; cy: number; r: number }
  | { t: 'path'; d: string };

export interface PrimGroup {
  fill: string;
  prims: Prim[];
}

/** Renderer-agnostic description of the artwork. Both SVG and Canvas consume this. */
export interface Scene {
  width: number;
  height: number;
  bg: string | null;
  groups: PrimGroup[];
  count: number;
  /** Top-left of cell (0,0) in scene units. Editors use it to map pointer to cell. */
  ox: number;
  oy: number;
}

/** Frame size and grid origin: margin around the grid, then padding to the format's aspect. */
export function frameOf(cols: number, rows: number, style: Style): { width: number; height: number; ox: number; oy: number } {
  const m = Math.max(0, Math.round(style.margin)) * UNIT;
  let width = cols * UNIT + m * 2;
  let height = rows * UNIT + m * 2;
  const aspect = formatAspect(style.format);
  if (aspect) {
    if (width / height < aspect) width = height * aspect;
    else height = width / aspect;
  }
  return { width, height, ox: (width - cols * UNIT) / 2, oy: (height - rows * UNIT) / 2 };
}

/** Rounds to 2 decimals and drops trailing zeros. */
export const fmt = (n: number): string => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
};

const MIN_DRAW = 0.15;

export function buildScene(g: Grid, style: Style): Scene {
  const frame = frameOf(g.cols, g.rows, style);
  const mx = frame.ox;
  const my = frame.oy;
  const gap = Math.min(0.6, Math.max(0, style.gap)) * UNIT;
  const full = UNIT - gap;
  const groups = new Map<string, Prim[]>();
  const push = (fill: string, p: Prim) => {
    let list = groups.get(fill);
    if (!list) groups.set(fill, (list = []));
    list.push(p);
  };
  const colorOf = (i: number) => cellColor(g, i, style);

  if (style.shape === Shape.Pill) {
    for (const r of findRuns(g, colorOf, style.pillAxis)) {
      const x = mx + r.x * UNIT + gap / 2;
      const y = my + r.y * UNIT + gap / 2;
      if (r.len === 1) {
        push(r.fill, { t: 'circle', cx: x + full / 2, cy: y + full / 2, r: full / 2 });
        continue;
      }
      const long = r.len * UNIT - gap;
      push(
        r.fill,
        r.dir === 'h'
          ? { t: 'rect', x, y, w: long, h: full, rx: full / 2 }
          : { t: 'rect', x, y, w: full, h: long, rx: full / 2 },
      );
    }
  } else if (style.shape === Shape.Square && gap === 0 && !style.sizeByTone) {
    // Flush squares: merge horizontal runs into a single rect. Same pixels, far fewer nodes.
    for (const r of findRuns(g, colorOf, 'h')) {
      push(r.fill, { t: 'rect', x: mx + r.x * UNIT, y: my + r.y * UNIT, w: r.len * UNIT, h: UNIT, rx: 0 });
    }
  } else {
    for (let y = 0; y < g.rows; y++) {
      for (let x = 0; x < g.cols; x++) {
        const i = y * g.cols + x;
        if (!g.on[i]) continue;
        const s = style.sizeByTone ? full * Math.sqrt(g.tone[i] / 255) : full;
        if (s < MIN_DRAW) continue;
        const cx = mx + x * UNIT + UNIT / 2;
        const cy = my + y * UNIT + UNIT / 2;
        push(colorOf(i), cellPrim(style, cx, cy, s));
      }
    }
  }

  const out: PrimGroup[] = [];
  let count = 0;
  for (const [fill, prims] of groups) {
    out.push({ fill, prims });
    count += prims.length;
  }
  return {
    width: frame.width,
    height: frame.height,
    ox: mx,
    oy: my,
    bg: style.transparentBg ? null : style.bg,
    groups: out,
    count,
  };
}

function cellPrim(style: Style, cx: number, cy: number, s: number): Prim {
  const h = s / 2;
  switch (style.shape) {
    case Shape.Circle:
      return { t: 'circle', cx, cy, r: h };
    case Shape.Rounded:
      return { t: 'rect', x: cx - h, y: cy - h, w: s, h: s, rx: Math.min(0.5, Math.max(0, style.radius)) * s };
    case Shape.Diamond:
      return { t: 'path', d: `M${fmt(cx)} ${fmt(cy - h)}L${fmt(cx + h)} ${fmt(cy)}L${fmt(cx)} ${fmt(cy + h)}L${fmt(cx - h)} ${fmt(cy)}Z` };
    case Shape.Cross: {
      const a = s * 0.18; // half arm thickness
      const p = [
        [cx - a, cy - h], [cx + a, cy - h], [cx + a, cy - a], [cx + h, cy - a],
        [cx + h, cy + a], [cx + a, cy + a], [cx + a, cy + h], [cx - a, cy + h],
        [cx - a, cy + a], [cx - h, cy + a], [cx - h, cy - a], [cx - a, cy - a],
      ];
      return { t: 'path', d: `M${p.map(([px, py]) => `${fmt(px)} ${fmt(py)}`).join('L')}Z` };
    }
    default:
      return { t: 'rect', x: cx - h, y: cy - h, w: s, h: s, rx: 0 };
  }
}
