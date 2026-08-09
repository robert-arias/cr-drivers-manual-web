import type { Question } from '@/lib/types';

// Practice questions for chapter 03.
const questions: Question[] = [
  {
    q: '¿Qué forma y color identifican a una señal preventiva?',
    options: [
      'Círculo blanco con orla roja.',
      'Rombo amarillo con símbolo negro.',
      'Rectángulo verde con texto blanco.',
      'Triángulo invertido con orla roja.',
    ],
    answer: 1,
    why: 'El rombo amarillo con símbolo negro es la familia preventiva: advierte de una condición del camino que exige precaución, sin prohibir maniobras.',
    src: 'Señales preventivas',
    d: 1,
  },
  {
    q: '¿Cuál de estas señales es reglamentaria?',
    options: [
      'Curva peligrosa a la derecha.',
      'Zona escolar.',
      'Prohibido adelantar.',
      'Hospital a 500 metros.',
    ],
    answer: 2,
    why: 'Las reglamentarias imponen obligaciones o prohibiciones y su incumplimiento es sancionable. Las otras tres advierten o informan.',
    src: 'Señales reglamentarias',
    d: 2,
  },
  {
    q: 'La señal de ALTO tiene forma octogonal. ¿Por qué esa forma es única?',
    options: [
      'Por razones estéticas del manual de señalización.',
      'Para que sea reconocible aunque la placa esté sucia, dañada o vista de espaldas.',
      'Porque es la forma más económica de fabricar.',
      'Para diferenciar las señales urbanas de las rurales.',
    ],
    answer: 1,
    why: 'La forma exclusiva permite identificar la señal aun sin leer el texto ni distinguir el color, lo que la vuelve legible en malas condiciones de visibilidad o conservación.',
    src: 'Leer por forma y color',
    d: 3,
  },
  {
    q: 'Una señal informativa de fondo azul indica normalmente:',
    options: [
      'Una prohibición temporal.',
      'Un destino y su distancia.',
      'La presencia de un servicio, como gasolinera u hospital.',
      'Una zona de obras.',
    ],
    answer: 2,
    why: 'En las informativas, el verde se reserva para destinos y distancias y el azul para servicios al usuario de la vía.',
    src: 'Señales informativas',
    d: 1,
  },
  {
    q: 'Ve una señal preventiva de curva cerrada. ¿Cuál es la conducta correcta?',
    options: [
      'Mantener la velocidad hasta comprobar la curva.',
      'Reducir la velocidad al leerla, antes de entrar en la curva.',
      'Frenar dentro de la curva si es necesario.',
      'Ignorarla: no impone obligación.',
    ],
    answer: 1,
    why: 'La reducción debe hacerse antes de entrar, en recta. Frenar dentro de la curva compromete la adherencia y es una causa habitual de pérdida de control.',
    src: 'Señales preventivas',
    d: 3,
  },
];

export default questions;
