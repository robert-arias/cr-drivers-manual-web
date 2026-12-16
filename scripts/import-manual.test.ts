import { describe, it, expect } from 'vitest';
import { stripIgnore, figures, mdxSafe, FIGURE_LABEL } from './import-manual.mjs';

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

describe('figures', () => {
  const fig = `<Figure>${FIGURE_LABEL}</Figure>`;

  it('turns a lone image marker into a placeholder figure', () => {
    expect(figures('Texto.\n\n> [Imagen]\n\n- ALTO')).toBe(`Texto.\n\n${fig}\n\n- ALTO`);
  });

  it('keeps the indentation of a marker inside a list item', () => {
    expect(figures('- Punto.\n\n  > [Imagen]\n\n  Más texto.')).toBe(
      `- Punto.\n\n  ${fig}\n\n  Más texto.`,
    );
  });

  it('makes a one-line quote after the marker the caption', () => {
    expect(figures('> [Imagen]\n>\n> Vista aérea de un retorno\n\nTexto.')).toBe(
      `<Figure caption="Vista aérea de un retorno">${FIGURE_LABEL}</Figure>\n\nTexto.`,
    );
  });

  it('puts the labels after the figure as plain text', () => {
    expect(figures('> [Imagen]\n>\n> - ALTO\n> - UNA VIA\n\nTexto.')).toBe(
      `${fig}\n\n- ALTO\n- UNA VIA\n\nTexto.`,
    );
  });

  it('leaves a marker inside a longer quote or a sentence alone', () => {
    const quote = '> Una cita.\n> [Imagen]';
    expect(figures(quote)).toBe(quote);
    const inline = 'El semáforo [Imagen] estaba en verde.';
    expect(figures(inline)).toBe(inline);
  });

  it('survives the MDX-safe pass unescaped', () => {
    expect(mdxSafe(figures('> [Imagen]'))).toBe(fig);
  });
});
