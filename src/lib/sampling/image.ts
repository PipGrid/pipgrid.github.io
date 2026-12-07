import type { Raster } from './raster.ts';

export const ImageFit = {
  Contain: 'contain',
  Cover: 'cover',
  Stretch: 'stretch',
} as const;
export type ImageFit = (typeof ImageFit)[keyof typeof ImageFit];

export interface LoadedImage {
  el: HTMLImageElement;
  width: number;
  height: number;
  name: string;
}

const ACCEPTED = /^image\/(png|jpe?g|gif|webp|svg\+xml|avif|bmp)$/;
export const isAcceptedImage = (type: string): boolean => ACCEPTED.test(type);

/** Decodes a file or blob entirely in memory. Nothing leaves the browser. */
export async function loadImage(blob: Blob, name = 'image'): Promise<LoadedImage> {
  const url = URL.createObjectURL(blob);
  try {
    const el = new Image();
    el.decoding = 'async';
    el.src = url;
    await el.decode();
    let width = el.naturalWidth;
    let height = el.naturalHeight;
    // SVGs without width/height report 0 (Firefox) or 150 (Chromium); give them a sane box.
    if (blob.type === 'image/svg+xml' && (!width || !height || (width === 300 && height === 150))) {
      const box = await svgViewBox(blob);
      width = box?.[0] ?? 512;
      height = box?.[1] ?? 512;
    }
    return { el, width: width || 512, height: height || 512, name };
  } finally {
    // Keep the URL alive until decode finished; drawImage works after revoke for decoded images.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

async function svgViewBox(blob: Blob): Promise<[number, number] | null> {
  const text = await blob.text();
  const m = text.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (!m) return null;
  const w = parseFloat(m[1]);
  const h = parseFloat(m[2]);
  if (!w || !h) return null;
  const k = 1024 / Math.max(w, h);
  return [w * k, h * k];
}

/** Draws the image into a raster sized for `cols x rows` sampling (8 px per cell). */
export function rasterizeImage(img: LoadedImage, cols: number, rows: number, fit: ImageFit): Raster {
  const S = Math.max(2, Math.min(8, Math.floor(1024 / Math.max(cols, rows))));
  const canvas = document.createElement('canvas');
  canvas.width = cols * S;
  canvas.height = rows * S;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const cw = canvas.width;
  const ch = canvas.height;
  let dw = cw;
  let dh = ch;
  if (fit !== ImageFit.Stretch) {
    const k = fit === ImageFit.Contain ? Math.min(cw / img.width, ch / img.height) : Math.max(cw / img.width, ch / img.height);
    dw = img.width * k;
    dh = img.height * k;
  }
  ctx.drawImage(img.el, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  return ctx.getImageData(0, 0, cw, ch);
}

/** Pulls the first usable image out of a paste or drop event. Also accepts pasted SVG markup. */
export async function imageFromDataTransfer(dt: DataTransfer | null): Promise<Blob | null> {
  if (!dt) return null;
  for (const item of Array.from(dt.items ?? [])) {
    if (item.kind === 'file' && isAcceptedImage(item.type)) {
      const f = item.getAsFile();
      if (f) return f;
    }
  }
  for (const f of Array.from(dt.files ?? [])) if (isAcceptedImage(f.type)) return f;
  const text = dt.getData('text/plain');
  if (text && /^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(text)) return new Blob([text], { type: 'image/svg+xml' });
  return null;
}
