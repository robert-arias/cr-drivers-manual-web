import type { APIRoute } from 'astro';
import { withBase } from '@/site/url';

/**
 * Crawlers only read robots.txt at the root of a host. Under a GitHub Pages
 * project path (`user.github.io/<repo>/robots.txt`) this file is ignored, so it
 * takes effect once the site is served from its own domain. Everything is
 * allowed, search and AI-search crawlers included.
 */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(withBase('/sitemap-index.xml'), site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
