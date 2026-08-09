import type { Question } from '@/lib/types';

// Practice questions for chapter 02.
const questions: Question[] = [
  {
    q: '¿Quién administra la red vial cantonal?',
    options: [
      'El MOPT.',
      'Las municipalidades.',
      'El COSEVI.',
      'La Dirección General de Tránsito.',
    ],
    answer: 1,
    why: 'La red vial cantonal —calles urbanas, caminos vecinales y no clasificados— está bajo competencia municipal, mientras que la red nacional corresponde al MOPT.',
    src: 'Clasificación de las vías',
    d: 2,
  },
  {
    q: '¿Cuáles usuarios se consideran vulnerables?',
    options: [
      'Los conductores sin experiencia.',
      'Los adultos mayores al volante.',
      'Peatones, ciclistas y motociclistas.',
      'Los pasajeros de transporte público.',
    ],
    answer: 2,
    why: 'Son vulnerables quienes no cuentan con protección estructural en caso de colisión, por lo que cualquier impacto se traduce directamente en lesiones graves.',
    src: 'Usuarios vulnerables',
    d: 1,
  },
  {
    q: 'Se acerca un tren a un cruce sin barreras ni señalización luminosa. ¿Qué corresponde?',
    options: [
      'El vehículo tiene prioridad si ya inició el cruce.',
      'Prioridad de quien llegue primero al cruce.',
      'El tren tiene derecho de vía siempre.',
      'Depende de la velocidad del tren.',
    ],
    answer: 2,
    why: 'El derecho de vía del tren es permanente y no depende de la señalización del cruce ni de quién llegó primero: su distancia de frenado hace imposible cualquier maniobra evasiva.',
    src: 'Prioridades de paso',
    d: 2,
  },
  {
    q: 'En una intersección sin señalización, dos vehículos llegan al mismo tiempo por vías de igual jerarquía. ¿Quién pasa?',
    options: [
      'El que viene por la derecha.',
      'El que viene por la izquierda.',
      'El vehículo de mayor tamaño.',
      'El que primero haga señas.',
    ],
    answer: 0,
    why: 'A igual jerarquía de vía y llegada simultánea, la prioridad corresponde a quien circula por la derecha.',
    src: 'Prioridades de paso',
    d: 3,
  },
];

export default questions;
