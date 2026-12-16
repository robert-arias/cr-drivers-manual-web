/** Primary navigation, rendered in the header. */
export const NAV = [
  { href: '/capitulos', label: 'Capítulos', match: /^\/capitulos/ },
  { href: '/practica', label: 'Práctica', match: /^\/practica/ },
  { href: '/acerca', label: 'Acerca de', match: /^\/acerca/ },
] as const;
