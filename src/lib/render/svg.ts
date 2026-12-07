import { fmt, type Prim, type Scene } from '../geometry/scene.ts';

export interface SvgOptions {
  /** Pixel width/height attributes. Defaults to the viewBox size. */
  pixelScale?: number;
  title?: string;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function primToSvg(p: Prim): string {
  switch (p.t) {
    case 'circle':
      return `<circle cx="${fmt(p.cx)}" cy="${fmt(p.cy)}" r="${fmt(p.r)}"/>`;
    case 'path':
      return `<path d="${p.d}"/>`;
    default:
      return p.rx > 0
        ? `<rect x="${fmt(p.x)}" y="${fmt(p.y)}" width="${fmt(p.w)}" height="${fmt(p.h)}" rx="${fmt(p.rx)}"/>`
        : `<rect x="${fmt(p.x)}" y="${fmt(p.y)}" width="${fmt(p.w)}" height="${fmt(p.h)}"/>`;
  }
}

/**
 * Pure string serializer. Output is deterministic, one primitive per line, grouped by fill.
 * Figma maps each <g> to a group and each primitive to an editable vector layer.
 */
export function sceneToSvg(scene: Scene, opts: SvgOptions = {}): string {
  const k = opts.pixelScale ?? 1;
  const w = fmt(scene.width);
  const h = fmt(scene.height);
  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(scene.width * k)}" height="${fmt(scene.height * k)}" viewBox="0 0 ${w} ${h}" shape-rendering="geometricPrecision">`,
  ];
  if (opts.title) lines.push(`  <title>${esc(opts.title)}</title>`);
  if (scene.bg) lines.push(`  <rect width="${w}" height="${h}" fill="${scene.bg}"/>`);
  for (const g of scene.groups) {
    lines.push(`  <g fill="${g.fill}">`);
    for (const p of g.prims) lines.push(`    ${primToSvg(p)}`);
    lines.push('  </g>');
  }
  lines.push('</svg>');
  return `${lines.join('\n')}\n`;
}
