import type { APIRoute } from 'astro';
import { PAGES, pagePath } from '../lib/site.ts';

/** Single-page site, so a hand-written sitemap beats pulling in an integration. */
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = PAGES.map((p) => {
    const path = `${base}${pagePath(p.slug)}`;
    const loc = site ? new URL(path, site).href : path;
    return `  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
