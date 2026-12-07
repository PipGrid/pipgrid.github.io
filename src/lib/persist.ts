import { createGrid, type Grid } from './grid.ts';
import { normalizeHex } from './color.ts';
import { ColorMode, DEFAULT_STYLE, Format, PillAxis, Shape, type Style } from './types.ts';
import type { Doc } from './presets.ts';

/**
 * Compact binary document format, used for autosave (localStorage) and share links (URL hash).
 * Layout: JSON header + cell planes [on | tone | ink | r | g | b], deflated when supported.
 */
const VERSION = 1;

interface Header {
  v: number;
  cols: number;
  rows: number;
  style: Style;
}

export function encodeBytes(doc: Doc): Uint8Array {
  const { grid: g } = doc;
  const header = new TextEncoder().encode(JSON.stringify({ v: VERSION, cols: g.cols, rows: g.rows, style: doc.style } satisfies Header));
  const n = g.cols * g.rows;
  const out = new Uint8Array(4 + header.length + n * 6);
  new DataView(out.buffer).setUint32(0, header.length);
  out.set(header, 4);
  let o = 4 + header.length;
  out.set(g.on, o);
  out.set(g.tone, (o += n));
  out.set(g.ink, (o += n));
  o += n;
  for (let i = 0; i < n; i++) {
    out[o + i] = (g.rgb[i] >> 16) & 255;
    out[o + n + i] = (g.rgb[i] >> 8) & 255;
    out[o + 2 * n + i] = g.rgb[i] & 255;
  }
  return out;
}

export function decodeBytes(bytes: Uint8Array): Doc | null {
  try {
    const hl = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    const header = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + hl))) as Header;
    if (header.v !== VERSION) return null;
    const g: Grid = createGrid(header.cols, header.rows);
    if (g.cols !== header.cols || g.rows !== header.rows) return null;
    const n = g.cols * g.rows;
    let o = 4 + hl;
    if (bytes.length < o + n * 6) return null;
    g.on.set(bytes.subarray(o, o + n));
    g.tone.set(bytes.subarray((o += n), o + n));
    g.ink.set(bytes.subarray((o += n), o + n));
    o += n;
    for (let i = 0; i < n; i++) g.rgb[i] = (bytes[o + i] << 16) | (bytes[o + n + i] << 8) | bytes[o + 2 * n + i];
    return { grid: g, style: sanitizeStyle(header.style) };
  } catch {
    return null;
  }
}

const oneOf = <T extends string>(map: Record<string, T>, v: unknown, d: T): T =>
  (Object.values(map) as string[]).includes(v as string) ? (v as T) : d;
const num = (v: unknown, d: number, lo: number, hi: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;

/** Never trust stored or shared input: coerce every field. */
export function sanitizeStyle(s: Partial<Style> | undefined): Style {
  const d = DEFAULT_STYLE;
  const src = s ?? {};
  const pal = Array.isArray(src.palette) ? src.palette.slice(0, 6).map((c) => normalizeHex(String(c))) : d.palette;
  return {
    shape: oneOf(Shape, src.shape, d.shape),
    radius: num(src.radius, d.radius, 0, 0.5),
    gap: num(src.gap, d.gap, 0, 0.6),
    sizeByTone: typeof src.sizeByTone === 'boolean' ? src.sizeByTone : d.sizeByTone,
    pillAxis: oneOf(PillAxis, src.pillAxis, d.pillAxis),
    colorMode: oneOf(ColorMode, src.colorMode, d.colorMode),
    fg: normalizeHex(String(src.fg ?? d.fg), d.fg),
    palette: pal.length >= 2 ? pal : d.palette,
    bg: normalizeHex(String(src.bg ?? d.bg), d.bg),
    transparentBg: typeof src.transparentBg === 'boolean' ? src.transparentBg : d.transparentBg,
    margin: num(src.margin, d.margin, 0, 8),
    format: oneOf(Format, src.format, d.format),
  };
}

const hasStreams = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const res = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}

const toB64Url = (bytes: Uint8Array): string => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64Url = (s: string): Uint8Array => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
};

/** "z" prefix = deflate-raw, "r" prefix = raw. */
export async function encodeDoc(doc: Doc): Promise<string> {
  const raw = encodeBytes(doc);
  if (hasStreams()) return `z${toB64Url(await pipe(raw, new CompressionStream('deflate-raw')))}`;
  return `r${toB64Url(raw)}`;
}

export async function decodeDoc(s: string): Promise<Doc | null> {
  try {
    const kind = s[0];
    const body = fromB64Url(s.slice(1));
    if (kind === 'z' && hasStreams()) return decodeBytes(await pipe(body, new DecompressionStream('deflate-raw')));
    if (kind === 'r') return decodeBytes(body);
    return null;
  } catch {
    return null;
  }
}

const STORAGE_KEY = 'pipgrid:doc:v1';
/** Autosaves written before the rename. Read once, then superseded by STORAGE_KEY. */
const LEGACY_KEYS = ['gridmint:doc:v1'];

/** Each landing page keeps its own autosave, so opening a tool page never overwrites other work. */
const keyFor = (page = '') => (page ? `${STORAGE_KEY}:${page}` : STORAGE_KEY);

export async function saveLocal(doc: Doc, page = ''): Promise<void> {
  try {
    localStorage.setItem(keyFor(page), await encodeDoc(doc));
  } catch {
    /* storage full or disabled: autosave is best effort */
  }
}

export async function loadLocal(page = ''): Promise<Doc | null> {
  try {
    const s = localStorage.getItem(keyFor(page)) ?? (page ? null : LEGACY_KEYS.map((k) => localStorage.getItem(k)).find(Boolean));
    return s ? decodeDoc(s) : null;
  } catch {
    return null;
  }
}
