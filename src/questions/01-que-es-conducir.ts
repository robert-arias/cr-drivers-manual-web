import type { Question } from '@/lib/types';

// Practice questions for chapter 01. `src` must match a section heading in
// 01-que-es-conducir.mdx so the "Fuente" link can jump back to it.
const questions: Question[] = [
  {
    q: 'Según la definición oficial, ¿qué significa conducir?',
    options: [
      'Operar correctamente los mandos de un vehículo motorizado.',
      'Manejar un vehículo por la vía pública reconociendo la seguridad vial como lo primero y más importante.',
      'Trasladarse de un punto a otro respetando los límites de velocidad.',
      'Tener licencia vigente y el vehículo al día.',
    ],
    answer: 1,
    why: 'La definición no se limita a la destreza técnica: incorpora expresamente el valor de la seguridad vial como prioridad para todas las personas que circulan por el sistema vial.',
    src: 'Conducir es convivir',
    d: 1,
  },
  {
    q: '¿Quiénes forman parte del sistema vial costarricense?',
    options: [
      'Únicamente los vehículos automotores matriculados.',
      'Los vehículos automotores y las bicicletas.',
      'Todos los usuarios de la vía, incluidos peatones, ciclistas, motociclistas, transporte de carga, emergencias y el tren.',
      'Los conductores con licencia vigente.',
    ],
    answer: 2,
    why: 'La vía es un espacio compartido. El sistema vial incluye a todos sus usuarios, tengan o no vehículo, y todos tienen derechos y deberes dentro de él.',
    src: 'La vía como espacio compartido',
    d: 1,
  },
  {
    q: 'Un peatón cruza fuera del paso peatonal frente a su vehículo. ¿Cuál es la actitud correcta?',
    options: [
      'Mantener la velocidad: la falta es del peatón.',
      'Pitar para que se apure y continuar.',
      'Reducir y ceder el paso, priorizando la vida por encima de quién tiene la razón.',
      'Acelerar para pasar antes de que llegue.',
    ],
    answer: 2,
    why: 'El error de otro usuario nunca justifica ponerlo en riesgo. El marco de tolerancia y respeto hacia la vida obliga a evitar el siniestro aunque la infracción no sea propia.',
    src: 'Derechos y deberes',
    d: 2,
  },
  {
    q: '¿Cuál es la causa principal de los siniestros de tránsito?',
    options: [
      'Las fallas mecánicas de los vehículos.',
      'El mal estado de la infraestructura vial.',
      'Las condiciones climáticas adversas.',
      'Las decisiones y conductas de las personas al conducir.',
    ],
    answer: 3,
    why: 'El factor humano —velocidad inadecuada, distracción, alcohol, fatiga e imprudencia— explica la gran mayoría de los casos. Es también el factor sobre el que el conductor tiene control directo.',
    src: 'El factor humano',
    d: 2,
  },
  {
    q: 'Va con retraso a una cita importante. ¿Qué establece el criterio normativo?',
    options: [
      'Se puede exceder moderadamente la velocidad si la vía está despejada.',
      'La seguridad vial es lo primero y lo más importante, sin excepción.',
      'Se puede usar el carril de emergencia si hay presa.',
      'La urgencia justifica adelantar en zonas de línea continua.',
    ],
    answer: 1,
    why: 'Ninguna urgencia personal modifica la jerarquía: la seguridad vial se mantiene por encima de la puntualidad o la conveniencia.',
    src: 'La seguridad vial es lo primero',
    d: 3,
  },
];

export default questions;
