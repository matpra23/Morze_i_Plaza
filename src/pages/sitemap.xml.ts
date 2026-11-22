import type { APIRoute } from 'astro';
import { langs, localePath, type Lang } from '../i18n';

// Podstrony są hashami (`/#morze`), więc w sitemap są tylko trzy wersje językowe strony głównej.
export const GET: APIRoute = ({ site }) => {
  const url = (lang: Lang) => new URL(localePath(lang), site).href;
  const alternates = [...langs, 'x-default' as const]
    .map(
      (l) =>
        `<xhtml:link rel="alternate" hreflang="${l}" href="${url(l === 'x-default' ? 'pl' : l)}"/>`,
    )
    .join('');
  const entries = langs.map((lang) => `<url><loc>${url(lang)}</loc>${alternates}</url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
