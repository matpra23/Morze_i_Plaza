import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default defineConfig(
  { ignores: ['dist/', '.astro/', 'node_modules/', 'tmp/', 'scripts/', 'docs/'] },
  tseslint.configs.recommended,
  astro.configs.recommended,
);
