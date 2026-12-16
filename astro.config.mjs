// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import rehypeSectionize from './src/markdown/rehype-sectionize.mjs';
import remarkKeep from './src/markdown/remark-keep.mjs';

// Production URL (sitemap + canonical links) and path prefix. CI sets both from
// GitHub Pages; locally they fall back to a placeholder origin and no prefix.
const SITE = process.env.SITE_URL || 'https://manual-de-conduccion.example';
const BASE = process.env.BASE_PATH || undefined;

// https://astro.build/config
export default defineConfig({
  site: SITE,
  base: BASE,
  // Static Site Generation: every page is prerendered to HTML at build time.
  // Interactive parts ship as hydrated React islands (client:* directives).
  output: 'static',
  integrations: [
    react(),
    mdx(),
    // Pages that only show this device's data are noindex; keep them out too.
    sitemap({ filter: (page) => !/\/practica\/(examen|historial|revision)\/?$/.test(page) }),
  ],
  vite: {
    optimizeDeps: {
      // button-sounds loads howler with a dynamic import, which Vite only
      // discovers on the first click. Pre-bundle both up front so the dev server
      // never re-optimizes mid-session (and drops the audio library) after a
      // check, build or test run rewrites node_modules/.vite.
      include: ['button-sounds', 'howler'],
    },
  },
  markdown: {
    // Keep authoring plain; the app styles prose with its own component styles.
    shikiConfig: { theme: 'css-variables' },
    // Normalise <Keep> (whole-paragraph and block forms) into inline <Keep>
    // inside paragraphs and list items, the shape the Resumen mode reads.
    remarkPlugins: [remarkKeep],
    // Wrap each `## H2` and its content in a <section> so the chapter reader can
    // page through them. Runs for .md and .mdx (mdx() extends this config).
    rehypePlugins: [rehypeSectionize],
  },
});
