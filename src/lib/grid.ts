import { INK_AUTO } from './types.ts';

/**
 * The grid is a flat, row-major cell matrix. Index = y * cols + x.
 * - on:   1 if the cell is active (drawn), 0 otherwise
 * - tone: ink density 0..255 (255 = full ink). Drives halftone scaling and palette mapping.
 * - ink:  manual palette slot painted with the brush, or INK_AUTO to derive it from tone
 * - rgb:  sampled source color 0xRRGGBB (used by the "Original" color mode)
 */
export interface Grid {
  cols: number;
  rows: number;
  on: Uint8Array;
  tone: Uint8Array;
  ink: Uint8Array;
  rgb: Uint32Array;
}

export const MIN_SIZE = 4;
export const MAX_SIZE = 128;

export const clampSize = (n: number): number =>
  Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(Number.isFinite(n) ? n : MIN_SIZE)));

export function createGrid(cols: number, rows: number): Grid {
  const c = clampSize(cols);
  const r = clampSize(rows);
  const n = c * r;
  return {
    cols: c,
    rows: r,
    on: new Uint8Array(n),
    tone: new Uint8Array(n).fill(255),
    ink: new Uint8Array(n).fill(INK_AUTO),
    rgb: new Uint32Array(n),
  };
}

export function cloneGrid(g: Grid): Grid {
  return {
    cols: g.cols,
    rows: g.rows,
    on: g.on.slice(),
    tone: g.tone.slice(),
    ink: g.ink.slice(),
    rgb: g.rgb.slice(),
  };
}

export const idx = (g: Grid, x: number, y: number): number => y * g.cols + x;

export const inBounds = (g: Grid, x: number, y: number): boolean =>
  x >= 0 && y >= 0 && x < g.cols && y < g.rows;

export const isOn = (g: Grid, x: number, y: number): boolean =>
  inBounds(g, x, y) && g.on[idx(g, x, y)] === 1;

export interface CellPaint {
  on: boolean;
  ink?: number;
  /** Packed 0xRRGGBB color stored for the "Original" color mode. */
  rgb?: number;
}

export function setCell(g: Grid, x: number, y: number, paint: CellPaint): boolean {
  if (!inBounds(g, x, y)) return false;
  const i = idx(g, x, y);
  const nextOn = paint.on ? 1 : 0;
  const nextInk = paint.on ? (paint.ink ?? INK_AUTO) : g.ink[i];
  const nextRgb = paint.on && paint.rgb !== undefined ? paint.rgb : g.rgb[i];
  if (g.on[i] === nextOn && g.ink[i] === nextInk && g.rgb[i] === nextRgb && (!paint.on || g.tone[i] === 255)) return false;
  g.on[i] = nextOn;
  if (paint.on) {
    g.tone[i] = 255;
    g.ink[i] = nextInk;
    g.rgb[i] = nextRgb;
  }
  return true;
}

export interface Symmetry {
  h: boolean;
  v: boolean;
}

/** Returns the cell plus its mirrored counterparts (deduplicated). */
export function mirrorPoints(g: Grid, x: number, y: number, sym: Symmetry): Array<[number, number]> {
  const mx = g.cols - 1 - x;
  const my = g.rows - 1 - y;
  const pts: Array<[number, number]> = [[x, y]];
  if (sym.h) pts.push([mx, y]);
  if (sym.v) pts.push([x, my]);
  if (sym.h && sym.v) pts.push([mx, my]);
  const seen = new Set<number>();
  return pts.filter(([px, py]) => {
    const k = py * g.cols + px;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function paintSymmetric(g: Grid, x: number, y: number, paint: CellPaint, sym: Symmetry): boolean {
  let changed = false;
  for (const [px, py] of mirrorPoints(g, x, y, sym)) changed = setCell(g, px, py, paint) || changed;
  return changed;
}

/** Bresenham line so fast drags do not leave holes. */
export function linePoints(x0: number, y0: number, x1: number, y1: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    pts.push([x, y]);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
  return pts;
}

/** 4-connected flood fill over cells sharing the start cell's on/ink state. */
export function floodFill(g: Grid, x: number, y: number, paint: CellPaint): boolean {
  if (!inBounds(g, x, y)) return false;
  const start = idx(g, x, y);
  const targetOn = g.on[start];
  const targetInk = g.ink[start];
  const nextOn = paint.on ? 1 : 0;
  const nextInk = paint.ink ?? INK_AUTO;
  if (targetOn === nextOn && (nextOn === 0 || targetInk === nextInk)) return false;
  const matches = (i: number) => g.on[i] === targetOn && (targetOn === 0 || g.ink[i] === targetInk);
  const stack = [start];
  const visited = new Uint8Array(g.on.length);
  while (stack.length) {
    const i = stack.pop()!;
    if (visited[i] || !matches(i)) continue;
    visited[i] = 1;
    g.on[i] = nextOn;
    if (nextOn) {
      g.ink[i] = nextInk;
      g.tone[i] = 255;
      if (paint.rgb !== undefined) g.rgb[i] = paint.rgb;
    }
    const cx = i % g.cols;
    const cy = (i - cx) / g.cols;
    if (cx > 0) stack.push(i - 1);
    if (cx < g.cols - 1) stack.push(i + 1);
    if (cy > 0) stack.push(i - g.cols);
    if (cy < g.rows - 1) stack.push(i + g.cols);
  }
  return true;
}

export function clearGrid(g: Grid): void {
  g.on.fill(0);
  g.tone.fill(255);
  g.ink.fill(INK_AUTO);
  g.rgb.fill(0);
}

/** Swaps active and empty cells. Tone is inverted too so halftones stay meaningful. */
export function invertGrid(g: Grid): void {
  for (let i = 0; i < g.on.length; i++) {
    g.on[i] = g.on[i] ? 0 : 1;
    g.tone[i] = g.on[i] ? 255 - g.tone[i] || 255 : g.tone[i];
  }
}

export function flipGrid(g: Grid, axis: 'h' | 'v'): void {
  const src = cloneGrid(g);
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const sx = axis === 'h' ? g.cols - 1 - x : x;
      const sy = axis === 'v' ? g.rows - 1 - y : y;
      copyCell(src, idx(src, sx, sy), g, idx(g, x, y));
    }
  }
}

/** Shift contents by (dx, dy), wrapping around the edges. */
export function shiftGrid(g: Grid, dx: number, dy: number): void {
  const src = cloneGrid(g);
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const sx = (((x - dx) % g.cols) + g.cols) % g.cols;
      const sy = (((y - dy) % g.rows) + g.rows) % g.rows;
      copyCell(src, idx(src, sx, sy), g, idx(g, x, y));
    }
  }
}

function copyCell(src: Grid, si: number, dst: Grid, di: number): void {
  dst.on[di] = src.on[si];
  dst.tone[di] = src.tone[si];
  dst.ink[di] = src.ink[si];
  dst.rgb[di] = src.rgb[si];
}

/** Resize keeping the artwork centered (crop or pad). */
export function resizeGrid(g: Grid, cols: number, rows: number): Grid {
  const next = createGrid(cols, rows);
  const ox = Math.floor((next.cols - g.cols) / 2);
  const oy = Math.floor((next.rows - g.rows) / 2);
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const nx = x + ox;
      const ny = y + oy;
      if (inBounds(next, nx, ny)) copyCell(g, idx(g, x, y), next, idx(next, nx, ny));
    }
  }
  return next;
}

export function countOn(g: Grid): number {
  let n = 0;
  for (let i = 0; i < g.on.length; i++) n += g.on[i];
  return n;
}

export function gridsEqual(a: Grid, b: Grid): boolean {
  if (a.cols !== b.cols || a.rows !== b.rows) return false;
  for (let i = 0; i < a.on.length; i++) {
    if (a.on[i] !== b.on[i] || a.tone[i] !== b.tone[i] || a.ink[i] !== b.ink[i] || a.rgb[i] !== b.rgb[i]) return false;
  }
  return true;
}
