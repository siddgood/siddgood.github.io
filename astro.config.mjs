// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Change to your real domain once you have one (used for RSS + canonical URLs).
  site: 'https://siddgood.github.io',
  redirects: { '/research': '/work' },
});
