/**
 * The path the site is deployed under: `/` on a custom domain or a user site,
 * `/<repo>/` on a GitHub Pages project site. CI passes it in as BASE_PATH and
 * astro.config.mjs hands it to Astro as `base`, which exposes it here.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Prefix a root-relative path (`/capitulos/…`, `/favicon.svg`) with the base
 * path. Every internal link and asset URL goes through this, so the site works
 * at a domain root and under a sub-path alike. Anything else (`https://…`,
 * `//cdn…`, `#id`, a relative path) is returned unchanged.
 */
export function withBase(path: string): string {
  return path.startsWith('/') && !path.startsWith('//') ? BASE + path : path;
}
