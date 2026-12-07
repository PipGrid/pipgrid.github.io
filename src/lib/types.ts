/**
 * Shared vocabulary for the grid engine.
 * Plain `as const` maps instead of enums, so values stay serializable strings.
 */

export const Shape = {
  Square: 'square',
  Rounded: 'rounded',
  Circle: 'circle',
  Diamond: 'diamond',
  Cross: 'cross',
  Pill: 'pill',
} as const;
export type Shape = (typeof Shape)[keyof typeof Shape];

export const SHAPE_LABELS: Record<Shape, string> = {
  square: 'Square',
  rounded: 'Rounded',
  circle: 'Dot',
  diamond: 'Diamond',
  cross: 'Cross',
  pill: 'Pill',
};

export const PillAxis = {
  Horizontal: 'h',
  Vertical: 'v',
  Auto: 'auto',
} as const;
export type PillAxis = (typeof PillAxis)[keyof typeof PillAxis];

export const ColorMode = {
  Solid: 'solid',
  Palette: 'palette',
  Original: 'original',
} as const;
export type ColorMode = (typeof ColorMode)[keyof typeof ColorMode];

export const Tool = {
  Brush: 'brush',
  Eraser: 'eraser',
  Fill: 'fill',
} as const;
export type Tool = (typeof Tool)[keyof typeof Tool];

export const InputMode = {
  Draw: 'draw',
  Text: 'text',
  Image: 'image',
} as const;
export type InputMode = (typeof InputMode)[keyof typeof InputMode];

export const Dither = {
  None: 'none',
  FloydSteinberg: 'fs',
  Bayer: 'bayer',
} as const;
export type Dither = (typeof Dither)[keyof typeof Dither];

export const ImageChannel = {
  Luminance: 'luminance',
  Alpha: 'alpha',
} as const;
export type ImageChannel = (typeof ImageChannel)[keyof typeof ImageChannel];

export const TextFont = {
  Matrix: 'matrix',
  Sans: 'sans',
  Mono: 'mono',
  Serif: 'serif',
} as const;
export type TextFont = (typeof TextFont)[keyof typeof TextFont];

/** Output frame formats. `free` hugs the grid; the others pad the artwork to a fixed canvas. */
export const Format = {
  Free: 'free',
  Wide: 'wide',
  Story: 'story',
  Post: 'post',
  Square: 'square',
} as const;
export type Format = (typeof Format)[keyof typeof Format];

export interface FormatSpec {
  label: string;
  /** Export size in pixels at 1x. */
  w: number;
  h: number;
  hint: string;
}

export const FORMATS: Record<Exclude<Format, 'free'>, FormatSpec> = {
  wide: { label: 'Wide', w: 1920, h: 1080, hint: '16:9, slides, video, banners' },
  story: { label: 'Story', w: 1080, h: 1920, hint: '9:16, stories, reels' },
  post: { label: 'Post', w: 1080, h: 1350, hint: '4:5, feed posts' },
  square: { label: 'Square', w: 1080, h: 1080, hint: '1:1, avatars, feed' },
};

/**
 * Grid dimensions that match a format: the short side keeps its cell count,
 * the long side follows the aspect ratio. Clamped to the 4..128 grid limits.
 */
export function gridForFormat(f: Format, cols: number, rows: number): [number, number] {
  if (f === 'free') return [cols, rows];
  const { w, h } = FORMATS[f];
  const clamp = (n: number) => Math.max(4, Math.min(128, Math.round(n)));
  const short = Math.min(cols, rows);
  if (w >= h) {
    const r = clamp(Math.min(short, 128 * (h / w)));
    return [clamp((r * w) / h), r];
  }
  const c = clamp(Math.min(short, 128 * (w / h)));
  return [c, clamp((c * h) / w)];
}

export const formatAspect = (f: Format): number | null => (f === 'free' ? null : FORMATS[f].w / FORMATS[f].h);

/** Value used in `Grid.ink` for "no manual brush color, derive from tone". */
export const INK_AUTO = 255;

/** Visual style. Independent of cell data so the same grid can be restyled freely. */
export interface Style {
  shape: Shape;
  /** Corner radius for Rounded, 0..0.5 of the cell's drawn size. */
  radius: number;
  /** Gap between cells, 0..0.6 of the cell pitch. */
  gap: number;
  /** Scale each cell by its tone (halftone). */
  sizeByTone: boolean;
  pillAxis: PillAxis;
  colorMode: ColorMode;
  /** Solid foreground color. */
  fg: string;
  /** Palette colors, ordered light to dark ink (index 0 = lightest tone). */
  palette: string[];
  bg: string;
  transparentBg: boolean;
  /** Empty cells around the artwork in exports, in cells. */
  margin: number;
  /** Output frame. Non-free formats center the artwork on a fixed aspect canvas. */
  format: Format;
}

export const DEFAULT_STYLE: Style = {
  shape: Shape.Circle,
  radius: 0.3,
  gap: 0.12,
  sizeByTone: true,
  pillAxis: PillAxis.Auto,
  colorMode: ColorMode.Solid,
  fg: '#ff6a13',
  palette: ['#ffd29e', '#ff9a3c', '#ff6a13', '#c2410c'],
  bg: '#141414',
  transparentBg: false,
  margin: 1,
  format: Format.Free,
};
