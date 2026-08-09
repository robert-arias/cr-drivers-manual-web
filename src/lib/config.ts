import type { Faq, UpcomingChapter } from './types';

/** Site-wide constants. */
export const SITE = {
  /** Full wordmark, shown in the header on wide screens. */
  wordmark: 'Manual de Conducción',
  /** Short wordmark, shown on phones. */
  wordmarkShort: 'Manual',
  track: 'Teórico · Costa Rica',
  law: 'Ley de Tránsito 9078 · Manual del conductor',
  footer:
    'Contenido de estudio basado en la Ley de Tránsito 9078 · Código disponible',
} as const;

/** localStorage keys. Bump the version suffix to invalidate old data. */
export const STORAGE = {
  progress: 'cr-manual-progress-v1',
  prefs: 'cr-manual-prefs-v1',
} as const;

/** Primary navigation, rendered in the header. */
export const NAV = [
  { href: '/capitulos', label: 'Capítulos', match: /^\/capitulos/ },
  { href: '/practica', label: 'Práctica', match: /^\/practica/ },
  { href: '/acerca', label: 'Acerca de', match: /^\/acerca/ },
] as const;

/** Chapters that are announced but not yet written (greyed-out in the index). */
export const UPCOMING: UpcomingChapter[] = [
  {
    num: '04',
    title: 'Señales horizontales y semáforos',
    blurb:
      'Demarcación de la calzada, líneas continuas y discontinuas, y el significado exacto de cada fase semafórica.',
  },
  {
    num: '05',
    title: 'Normas de circulación y velocidad',
    blurb:
      'Límites por tipo de vía, distancias de seguridad, adelantamientos y maniobras de estacionamiento.',
  },
  {
    num: '06',
    title: 'Licencias, documentos y multas',
    blurb:
      'Categorías de licencia, documentación obligatoria y el régimen sancionatorio de la Ley 9078.',
  },
  {
    num: '07',
    title: 'Seguridad vial y factores de riesgo',
    blurb:
      'Alcohol, fatiga, distracciones y el uso correcto de los dispositivos de seguridad.',
  },
  {
    num: '08',
    title: 'Primeros auxilios y emergencias',
    blurb:
      'Qué hacer en los primeros minutos después de un siniestro, y qué no hacer nunca.',
  },
];

/** FAQ entries for the "Acerca de" page. */
export const FAQS: Faq[] = [
  {
    q: '¿Qué es este manual?',
    a: [
      'Un material de estudio para el examen teórico de conducir en Costa Rica, organizado en capítulos cortos con preguntas de práctica al final de cada uno.',
      'Está pensado para leerse de corrido: una sección por pantalla, sin distracciones y sin necesidad de crear una cuenta.',
    ],
  },
  {
    q: '¿De dónde sale el contenido?',
    a: [
      'De la Ley de Tránsito 9078 y del material oficial de preparación. Cada pregunta de práctica indica la sección exacta del capítulo de la que proviene, para que se pueda verificar.',
      'Cuando una respuesta no le cierre, el enlace «Fuente» lo lleva directo al párrafo correspondiente.',
    ],
  },
  {
    q: '¿Cómo funciona el modo Resumen?',
    a: [
      'El resumen no es un texto aparte: es el mismo capítulo con lo accesorio removido. Al activarlo, las partes que no son esenciales se tachan y desaparecen, y lo que queda se reacomoda.',
      'Sirve para repasar rápido antes del examen, después de haber leído el texto completo al menos una vez.',
    ],
  },
  {
    q: '¿Es un sitio oficial?',
    a: [
      'No. No tiene relación con el MOPT, el COSEVI ni con ninguna entidad estatal: es un proyecto independiente de estudio.',
      'El trámite, los requisitos y la cita para el examen se gestionan siempre por los canales oficiales.',
    ],
  },
  {
    q: '¿Dónde se guarda mi progreso?',
    a: [
      'En su propio navegador. No hay servidor ni cuenta y no se envía nada a ningún lado: si cambia de dispositivo o borra los datos del navegador, el progreso vuelve a cero.',
    ],
  },
  {
    q: '¿Puedo contribuir?',
    a: [
      'Sí. El código del proyecto está disponible públicamente: se aceptan correcciones de contenido, preguntas nuevas y traducciones.',
      'El manual de motocicleta está en camino y es un buen lugar para empezar a colaborar.',
    ],
  },
];
