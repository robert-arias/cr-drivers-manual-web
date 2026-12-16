import { describe, it, expect } from 'vitest';
import { stripIgnore } from './import-manual.mjs';

describe('stripIgnore', () => {
  it('drops an inline span, e.g. the numbering in a title', () => {
    expect(stripIgnore('## <Ignore>4. </Ignore>Intersecciones\n')).toBe('## Intersecciones\n');
  });

  it('drops a block whose tags sit on their own lines', () => {
    const src = [
      'Antes.',
      '',
      '<Ignore>',
      '',
      '## Actividad de aprendizaje 10',
      '',
      '1. Pregunta…',
      '',
      '</Ignore>',
      '',
      '## Rotonda',
    ].join('\n');
    expect(stripIgnore(src)).toBe('Antes.\n\n## Rotonda');
  });

  it('keeps <Keep> and everything outside the tags', () => {
    const src = '<Keep>Dato.</Keep> <Ignore>comentario</Ignore>fin';
    expect(stripIgnore(src)).toBe('<Keep>Dato.</Keep> fin');
  });

  it('rejects an unpaired tag', () => {
    expect(() => stripIgnore('<Ignore>sin cierre', 'x.md')).toThrow(/x\.md: unpaired/);
  });
});
