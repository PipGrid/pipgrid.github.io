import type { Prim, Scene } from '../geometry/scene.ts';

const pathCache = new Map<string, Path2D>();
const cachedPath = (d: string): Path2D => {
  let p = pathCache.get(d);
  if (!p) {
    if (pathCache.size > 20_000) pathCache.clear();
    p = new Path2D(d);
    pathCache.set(d, p);
  }
  return p;
};

function addPrim(ctx: CanvasRenderingContext2D, p: Prim): void {
  switch (p.t) {
    case 'circle':
      ctx.moveTo(p.cx + p.r, p.cy);
      ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
      break;
    case 'rect':
      if (p.rx > 0) ctx.roundRect(p.x, p.y, p.w, p.h, Math.min(p.rx, p.w / 2, p.h / 2));
      else ctx.rect(p.x, p.y, p.w, p.h);
      break;
    default:
      break;
  }
}

/**
 * Draws a scene in scene units. The caller sets the transform (scale/offset) beforehand,
 * so the same code serves the live editor and the PNG exporter.
 */
export function drawScene(ctx: CanvasRenderingContext2D, scene: Scene, opts: { drawBg?: boolean } = {}): void {
  if (opts.drawBg !== false && scene.bg) {
    ctx.fillStyle = scene.bg;
    ctx.fillRect(0, 0, scene.width, scene.height);
  }
  for (const g of scene.groups) {
    ctx.fillStyle = g.fill;
    ctx.beginPath();
    let hasPaths = false;
    for (const p of g.prims) {
      if (p.t === 'path') hasPaths = true;
      else addPrim(ctx, p);
    }
    ctx.fill();
    if (hasPaths) for (const p of g.prims) if (p.t === 'path') ctx.fill(cachedPath(p.d));
  }
}

/** Renders the scene to a PNG blob at `pxPerUnit` pixels per scene unit. */
export async function sceneToPng(scene: Scene, pxPerUnit: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(scene.width * pxPerUnit);
  canvas.height = Math.round(scene.height * pxPerUnit);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(pxPerUnit, pxPerUnit);
  drawScene(ctx, scene);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png'),
  );
}
