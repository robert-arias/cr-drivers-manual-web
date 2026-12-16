/** One FAQ entry on the "Acerca de" page. `a` is a list of paragraphs. */
export interface Faq {
  q: string;
  a: string[];
}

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
      'Del Manual para aspirante a conductor de automóvil (MOPT, COSEVI y Dirección General de Educación Vial, 1.ª edición, 2026, ISBN 978-9977-61-062-7), que se basa en la Ley de Tránsito 9078. Cada pregunta de práctica indica la sección exacta del capítulo de la que proviene, para que se pueda verificar.',
      'Cuando una respuesta no te cierre, el enlace «Fuente» te lleva directo al párrafo correspondiente.',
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
      'En tu propio navegador. No hay servidor ni cuenta y no se envía nada a ningún lado: si cambiás de dispositivo o borrás los datos del navegador, el progreso vuelve a cero.',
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
