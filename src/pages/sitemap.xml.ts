import type { APIRoute } from 'astro';
import { langs, localePath, pages, type Lang, type Page } from '../i18n';

export const GET: APIRoute = ({ site }) => {
  const url = (lang: Lang, page: Page) => new URL(localePath(lang, page), site).href;
  const entries = pages.flatMap((page) =>
    langs.map((lang) => {
      const alternates = [...langs, 'x-default' as const]
        .map((l) => {
          const href = url(l === 'x-default' ? 'pl' : l, page);
          return `<xhtml:link rel="alternate" hreflang="${l}" href="${href}"/>`;
        })
        .join('');
      return `<url><loc>${url(lang, page)}</loc>${alternates}</url>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
