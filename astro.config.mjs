import { defineConfig, fontProviders } from 'astro/config';
import node from '@astrojs/node';

// Podstrony są hashami na stronie głównej (E1-D21), a stare adresy tylko przekierowują.
// Slugi z językiem (`/en/morze/`) prowadzą na stronę główną tego języka.
const pages = ['morze', 'plaza', 'opinie'];
const redirects = {
  '/galeriamorze/galerymorze.html': '/#morze',
  '/galeriaplaza/galeryplaza.html': '/#plaza',
  '/opinie/opinie.html': '/#opinie',
};
for (const prefix of ['', '/en', '/de']) {
  for (const page of pages) {
    redirects[`${prefix}/${page}/`] = `${prefix}/#${page}`;
    if (!prefix) redirects[`/${page}.html`] = `/#${page}`;
  }
}

// Bez adaptera Astro zapisuje przekierowania jako statyczne pliki HTML (GitHub Pages); adapter Node obsługuje je dopiero w runtime.
const adapter = process.env.GITHUB_PAGES === 'true' ? undefined : node({ mode: 'standalone' });

export default defineConfig({
  site: 'https://morzeiplaza.com',
  output: 'static',
  adapter,
  trailingSlash: 'ignore',
  redirects,
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Montserrat',
      cssVariable: '--font-sans',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
    },
  ],
});
