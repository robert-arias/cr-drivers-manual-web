import { describe, expect, it } from 'vitest';
import { absoluteUrl, breadcrumbList, jsonLdScript } from './seo';

describe('absoluteUrl', () => {
  it('gives page paths a trailing slash, as the sitemap lists them', () => {
    const site = 'https://user.github.io';
    expect(absoluteUrl('/repo/capitulos', site)).toBe('https://user.github.io/repo/capitulos/');
    expect(absoluteUrl('/repo/capitulos/', site)).toBe('https://user.github.io/repo/capitulos/');
    expect(absoluteUrl('/', site)).toBe('https://user.github.io/');
  });

  it('leaves file paths alone and drops query and fragment', () => {
    expect(absoluteUrl('/og.png', 'https://example.cr')).toBe('https://example.cr/og.png');
    expect(absoluteUrl('/practica/examen?set=all#x', 'https://example.cr')).toBe(
      'https://example.cr/practica/examen/',
    );
  });
});

describe('breadcrumbList', () => {
  it('numbers the trail from 1', () => {
    const ld = breadcrumbList([
      { name: 'Inicio', url: 'https://example.cr/' },
      { name: 'Capítulos', url: 'https://example.cr/capitulos/' },
    ]);
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(ld.itemListElement[1]).toMatchObject({ name: 'Capítulos' });
  });
});

describe('jsonLdScript', () => {
  it('cannot close the script element early', () => {
    const out = jsonLdScript([{ name: '</script><script>alert(1)</script>' }]);
    expect(out).not.toContain('</script>');
    expect(JSON.parse(out)['@graph'][0].name).toBe('</script><script>alert(1)</script>');
  });
});
