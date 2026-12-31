// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import { math } from './src/plugins/math.mjs';

export default defineConfig({
  // Change to your real domain once you have one (used for RSS + canonical URLs).
  site: 'https://siddgood.github.io',
  redirects: { '/research': '/work/' },
  integrations: [mdx()],
  markdown: { processor: satteri({ features: { math: true }, hastPlugins: [math] }) },
});
