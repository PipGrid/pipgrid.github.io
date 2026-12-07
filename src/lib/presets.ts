import { createGrid, type Grid } from './grid.ts';
import { findPalette } from './palettes.ts';
import { matrixText } from './sampling/text.ts';
import { ColorMode, DEFAULT_STYLE, PillAxis, Shape, type Style } from './types.ts';

export interface Doc {
  grid: Grid;
  style: Style;
}

export interface Preset {
  id: string;
  name: string;
  build: () => Doc;
}

const themed = (paletteId: string, patch: Partial<Style>): Style => {
  const p = findPalette(paletteId)!;
  return { ...DEFAULT_STYLE, bg: p.bg, fg: p.fg, palette: [...p.palette], ...patch };
};

/** Fills a grid from a field function returning ink 0..1 per cell center (in -1..1 space). */
function field(cols: number, rows: number, f: (u: number, v: number) => number, threshold = 0.02): Grid {
  const g = createGrid(cols, rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const u = ((x + 0.5) / cols) * 2 - 1;
      const v = ((y + 0.5) / rows) * 2 - 1;
      const ink = Math.max(0, Math.min(1, f(u, v)));
      const i = y * cols + x;
      g.on[i] = ink > threshold ? 1 : 0;
      g.tone[i] = Math.max(1, Math.round(ink * 255));
    }
  }
  return g;
}

export const PRESETS: readonly Preset[] = [
  {
    id: 'sphere',
    name: 'Halftone Sphere',
    build: () => ({
      grid: field(32, 32, (u, v) => {
        const r = 0.86;
        const d2 = (u * u + v * v) / (r * r);
        if (d2 > 1) return 0;
        const nz = Math.sqrt(1 - d2);
        const [lx, ly, lz] = [-0.5, -0.6, 0.62];
        const lit = Math.max(0, (u / r) * lx + (v / r) * ly + nz * lz);
        return 0.12 + 0.88 * lit ** 1.4;
      }, 0.05),
      style: themed('amber', { shape: Shape.Circle, sizeByTone: true, gap: 0.08, colorMode: ColorMode.Solid }),
    }),
  },
  {
    id: 'orbit',
    name: 'Orbit Mark',
    build: () => ({
      grid: field(24, 24, (u, v) => {
        const d = Math.hypot(u, v);
        const ring = d > 0.62 && d < 0.92;
        const dot = d < 0.28;
        const moon = Math.hypot(u - 0.52, v + 0.52) < 0.2;
        return ring || dot || moon ? 1 : 0;
      }, 0.5),
      style: themed('te', { shape: Shape.Pill, pillAxis: PillAxis.Auto, gap: 0.14, sizeByTone: false, margin: 2 }),
    }),
  },
  {
    id: 'text',
    name: 'Matrix Text',
    build: () => ({
      grid: matrixText('PIP\nGRID', 64, 32, { tracking: 1, leading: 1, scale: 0 }),
      style: themed('acid', { shape: Shape.Circle, gap: 0.2, sizeByTone: false, margin: 1 }),
    }),
  },
  {
    id: 'heart',
    name: 'Pixel Heart',
    build: () => ({
      grid: field(16, 16, (u, v) => {
        const x = u * 1.25;
        const y = -(v * 1.25 - 0.1);
        const a = x * x + y * y - 1;
        return a * a * a - x * x * y * y * y <= 0 ? 1 : 0;
      }, 0.5),
      style: themed('swiss', { shape: Shape.Square, gap: 0, sizeByTone: false, margin: 2 }),
    }),
  },
  {
    id: 'burst',
    name: 'Cross Burst',
    build: () => ({
      grid: field(24, 24, (u, v) => {
        const d = Math.hypot(u, v);
        const a = Math.atan2(v, u);
        const rays = Math.abs(Math.cos(a * 4));
        return d < 0.95 ? (rays > 0.82 ? 1 - d * 0.4 : d < 0.35 ? 0.9 : 0) : 0;
      }, 0.2),
      style: themed('blueprint', { shape: Shape.Cross, gap: 0.1, sizeByTone: true, margin: 1 }),
    }),
  },
];

export const DEFAULT_PRESET_ID = 'sphere';
export const buildPreset = (id: string): Doc => (PRESETS.find((p) => p.id === id) ?? PRESETS[0]).build();
