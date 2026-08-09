// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import rehypeSectionize from './src/lib/rehype-sectionize.mjs';

// Update this to the production URL when deploying (used by sitemap + canonical links).
const SITE = 'https://manual-de-conduccion.example';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // Static Site Generation: every page is prerendered to HTML at build time.
  // Interactive parts ship as hydrated React islands (client:* directives).
  output: 'static',
  integrations: [react(), mdx(), sitemap()],
  markdown: {
    // Keep authoring plain; the app styles prose with its own component styles.
    shikiConfig: { theme: 'css-variables' },
    // Wrap each `## H2` and its content in a <section> so the chapter reader can
    // page through them. Runs for .md and .mdx (mdx() extends this config).
    rehypePlugins: [rehypeSectionize],
  },
});
