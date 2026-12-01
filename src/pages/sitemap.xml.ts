import type { APIRoute } from 'astro';
import { origin, pages } from '../site.mjs';

export const GET: APIRoute = () => {
  const entries = pages.filter((page) => !('noindex' in page && page.noindex))
    .map((page) => `<url><loc>${origin}${page.path}</loc></url>`);
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') + '\n</urlset>\n', { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
