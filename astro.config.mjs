import { defineConfig, fontProviders } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
  site: 'https://morzeiplaza.com',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  redirects: {
    '/index.html': '/',
    '/galeriamorze/galerymorze.html': '/morze/',
    '/galeriaplaza/galeryplaza.html': '/plaza/',
    '/opinie/opinie.html': '/opinie/',
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Montserrat',
      cssVariable: '--font-sans',
      weights: [400, 500, 600, 700],
      subsets: ['latin', 'latin-ext'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Roboto Slab',
      cssVariable: '--font-serif',
      weights: [400, 600, 700],
      subsets: ['latin', 'latin-ext'],
    },
  ],
});
