import type { Grid } from './grid.ts';
import { ColorMode, INK_AUTO, type Style } from './types.ts';

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export function normalizeHex(input: string, fallback = '#000000'): string {
  let s = input.trim().toLowerCase();
  if (!s.startsWith('#')) s = `#${s}`;
  if (/^#[0-9a-f]{3}$/.test(s)) s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return /^#[0-9a-f]{6}$/.test(s) ? s : fallback;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(normalizeHex(hex).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const packRgb = (r: number, g: number, b: number): number =>
  ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);

export const rgbIntToHex = (n: number): string => `#${(n & 0xffffff).toString(16).padStart(6, '0')}`;

/** Relative luminance (sRGB, linearized), 0..1. */
export function luminance(r: number, g: number, b: number): number {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Perceptual lightness proxy, 0..1. Good enough for thresholding images. */
export const lightness = (r: number, g: number, b: number): number => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

export function contrastRatio(a: string, b: string): number {
  const la = luminance(...hexToRgb(a));
  const lb = luminance(...hexToRgb(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Maps a tone (0..255) to one of `n` palette slots. */
export const toneToSlot = (tone: number, n: number): number =>
  Math.min(n - 1, Math.floor((tone / 256) * n));

/** Resolved fill color for an active cell. */
export function cellColor(g: Grid, i: number, style: Style): string {
  switch (style.colorMode) {
    case ColorMode.Original:
      return rgbIntToHex(g.rgb[i]);
    case ColorMode.Palette: {
      const pal = style.palette.length ? style.palette : [style.fg];
      const ink = g.ink[i];
      if (ink !== INK_AUTO) return pal[Math.min(ink, pal.length - 1)];
      return pal[toneToSlot(g.tone[i], pal.length)];
    }
    default:
      return style.fg;
  }
}
