import { afterEach, describe, expect, it, vi } from 'vitest';

/** Load url.ts fresh with BASE_URL set the way Astro sets it for a given `base`. */
async function withBaseFor(baseUrl: string) {
  vi.stubEnv('BASE_URL', baseUrl);
  vi.resetModules();
  return (await import('./url')).withBase;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('withBase', () => {
  it('leaves root paths alone at a domain root (custom domain)', async () => {
    const withBase = await withBaseFor('/');
    expect(withBase('/')).toBe('/');
    expect(withBase('/capitulos/01-intro?s=2')).toBe('/capitulos/01-intro?s=2');
  });

  it('prefixes root paths under a sub-path, with or without a trailing slash', async () => {
    for (const base of ['/repo', '/repo/']) {
      const withBase = await withBaseFor(base);
      expect(withBase('/')).toBe('/repo/');
      expect(withBase('/practica/examen?set=all')).toBe('/repo/practica/examen?set=all');
      expect(withBase('/sounds/')).toBe('/repo/sounds/');
    }
  });

  it('leaves external, protocol-relative, fragment and relative URLs alone', async () => {
    const withBase = await withBaseFor('/repo');
    for (const url of ['https://example.com/x', '//cdn.example.com/x', '#main', 'img/a.png']) {
      expect(withBase(url)).toBe(url);
    }
  });
});
