# Personal website

A small static site built with [Astro](https://astro.build): an About/home page, a Selected work page (research and projects), and a Markdown blog with RSS. Light mode uses an off-white background; dark mode follows the visitor's system setting and has a toggle in the floating nav box (`src/components/NavBox.astro`).

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs static files to dist/
```

## Where to edit things

| What | File |
| --- | --- |
| Name, contact links, CV path, home-page updates | `src/data/site.ts` |
| Bio paragraphs | `src/pages/index.astro` |
| Papers and projects | `src/data/projects.ts` |
| Blog posts (one Markdown file each) | `src/content/blog/` |
| Colors, fonts, light/dark palettes | `src/styles/global.css` |
| Home-page drawing | `scripts/draw-bay.mjs` (run it to redraw), shown by `src/components/BayPanorama.astro` |
| CV | put it at `public/cv.pdf` |
| Your domain (for RSS) | `astro.config.mjs` → `site` |

Each page has its own accent color (gold for home, teal for selected work, olive for the blog), set in `global.css`.

## Fonts

Newsreader (body), IBM Plex Mono (tags and small bracketed links) and Redaction 20 (titles). All three are served from the site itself through `@fontsource` packages, so no request goes to Google.

## New blog post

Create `src/content/blog/my-post.md`:

```md
---
title: my post
date: 2026-12-20
tag: essay        # anything: essay, guide, note...
description: optional one-liner for RSS
draft: false      # true hides it
---

Write here.
```

Math works in any post: `$x^2$` inline, `$$ ... $$` on its own line. To use a component in a post (like the interactive drawings in `src/components/nn/`), name the file `.mdx` and import it at the top.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages via `.github/workflows/deploy.yml`. In the repo's Settings → Pages, the source must be set to "GitHub Actions".
