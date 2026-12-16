/**
 * Search metadata: canonical URLs, Open Graph image, and the JSON-LD the pages
 * embed. Kept to what Google documents a use for (BreadcrumbList, WebSite site
 * name) plus plain schema.org that states facts already visible on the page.
 * Nothing here may claim what the page does not show (see PRODUCT.md).
 */
import { SITE } from './site';

/** The book the chapters transcribe, as its own colophon gives it. */
export const SOURCE_BOOK = {
  name: 'Manual para aspirante a conductor de automóvil',
  isbn: '978-9977-61-062-7',
  edition: '1.ª edición',
  year: '2026',
  publishers: [
    'Ministerio de Obras Públicas y Transportes (MOPT)',
    'Consejo de Seguridad Vial (COSEVI)',
    'Dirección General de Educación Vial',
  ],
} as const;

/** The traffic law the manual is based on. */
export const SOURCE_LAW = {
  name: 'Ley de Tránsito por Vías Públicas Terrestres y Seguridad Vial, n.º 9078',
  alternateName: 'Ley de Tránsito 9078',
} as const;

/** Share image in public/ (1200×630), rendered by scripts/og-image.mjs. */
export const OG_IMAGE = {
  path: '/og.png',
  width: 1200,
  height: 630,
  alt: 'Manual de Conducción: examen teórico de manejo, Costa Rica. Licencia B1, gratis y sin cuentas.',
} as const;

/** Default description, for pages that do not set their own. */
export const DEFAULT_DESCRIPTION =
  'Estudiá gratis para el examen teórico de manejo de Costa Rica (licencia B1): el manual por capítulos y preguntas de práctica con la fuente de cada respuesta. Sin cuentas.';

/**
 * Absolute canonical URL for a path that already carries the base path
 * (as `Astro.url.pathname` or `withBase()` give it). Page paths end in `/`,
 * the form the static build writes and the sitemap lists; file paths
 * (`/og.png`) are left as they are.
 */
export function absoluteUrl(path: string, site: URL | string): string {
  const url = new URL(path, site);
  url.search = '';
  url.hash = '';
  const last = url.pathname.split('/').pop() ?? '';
  if (!last.includes('.') && !url.pathname.endsWith('/')) url.pathname += '/';
  return url.href;
}

/** One step of a breadcrumb trail: a name and its absolute URL. */
export interface TrailItem {
  name: string;
  url: string;
}

/** schema.org BreadcrumbList for a trail that starts at the home page. */
export function breadcrumbList(trail: TrailItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: t.url,
    })),
  };
}

/** schema.org WebSite for the home page (Google reads its name as the site name). */
export function webSite(homeUrl: string, description: string) {
  return {
    '@type': 'WebSite',
    '@id': `${homeUrl}#website`,
    name: SITE.wordmark,
    alternateName: 'Manual de Conducción · Examen teórico Costa Rica',
    url: homeUrl,
    description,
    inLanguage: 'es-CR',
  };
}

/** schema.org Book for the source manual. */
export function sourceBook() {
  return {
    '@type': 'Book',
    name: SOURCE_BOOK.name,
    isbn: SOURCE_BOOK.isbn,
    bookEdition: SOURCE_BOOK.edition,
    datePublished: SOURCE_BOOK.year,
    inLanguage: 'es',
    publisher: SOURCE_BOOK.publishers.map((name) => ({ '@type': 'GovernmentOrganization', name })),
  };
}

/** schema.org Legislation for the traffic law. */
export function sourceLaw() {
  return {
    '@type': 'Legislation',
    name: SOURCE_LAW.name,
    alternateName: SOURCE_LAW.alternateName,
    legislationIdentifier: '9078',
    legislationJurisdiction: 'CR',
  };
}

/** What a chapter page is: one chapter of the study manual, read for the exam. */
export function chapterResource(opts: {
  url: string;
  homeUrl: string;
  num: string;
  title: string;
  description: string;
  sections: string[];
  image: string;
}) {
  return {
    '@type': ['Article', 'LearningResource'],
    '@id': `${opts.url}#chapter`,
    url: opts.url,
    headline: opts.title,
    name: `Capítulo ${opts.num}: ${opts.title}`,
    description: opts.description,
    image: opts.image,
    inLanguage: 'es-CR',
    position: Number(opts.num),
    learningResourceType: 'Capítulo de estudio',
    educationalUse: 'Preparación del examen teórico de manejo, licencia B1',
    isAccessibleForFree: true,
    isPartOf: { '@id': `${opts.homeUrl}#website` },
    isBasedOn: [sourceBook(), sourceLaw()],
    about: [
      { '@type': 'Thing', name: 'Examen teórico de manejo de Costa Rica' },
      { '@type': 'Thing', name: 'Licencia de conducir B1' },
    ],
    // The chapter's own section headings, as the page shows them.
    hasPart: opts.sections.map((name) => ({ '@type': 'WebPageElement', name })),
  };
}

/** Wrap one or more nodes in a JSON-LD document, safe to inline in <script>. */
export function jsonLdScript(nodes: object[]): string {
  const doc = { '@context': 'https://schema.org', '@graph': nodes };
  // `<` cannot end the script element early once escaped.
  return JSON.stringify(doc).replace(/</g, '\\u003c');
}
