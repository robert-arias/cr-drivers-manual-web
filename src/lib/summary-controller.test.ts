// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { SummaryController } from './summary-controller';

/** Build a section the way the reader receives it and split it into keep/drop. */
function built(html: string): HTMLElement {
  const section = document.createElement('section');
  section.className = 'chapter-section';
  section.innerHTML = html.replace(/>\s+</g, '><');
  new SummaryController(() => false).build(section);
  return section;
}

/** Text a reader sees in summary mode: everything not dropped or emptied. */
function summaryText(section: HTMLElement): string {
  const clone = section.cloneNode(true) as HTMLElement;
  // .keep-short stays: in summary mode it is shown in place of the full wording.
  clone.querySelectorAll('.sum-drop, .sum-empty').forEach((el) => el.remove());
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
}

describe('SummaryController', () => {
  it('drops untagged text and keeps <Keep> fragments', () => {
    const s = built('<p>Contexto. <span data-keep>Esencial.</span> Más contexto.</p>');
    expect(summaryText(s)).toBe('Esencial.');
  });

  it('keeps a kept sub-list even when its parent item has no <Keep>', () => {
    const s = built(`
      <ul><li>Tipos de vías:
        <ul><li><span data-keep>Primarias.</span></li><li><span data-keep>Secundarias.</span></li></ul>
      </li></ul>`);
    expect(summaryText(s)).toBe('Primarias.Secundarias.');
    expect(s.querySelector('ul ul')?.classList.contains('sum-empty')).toBe(false);
    expect(s.querySelector('ul > li')?.classList.contains('sum-empty')).toBe(false);
  });

  it('keeps the paragraphs of a loose list item', () => {
    const s = built(`
      <ol><li><p><span data-keep>Paso uno.</span></p><p><span data-keep>NOTA: detalle.</span></p></li></ol>`);
    expect(summaryText(s)).toBe('Paso uno.NOTA: detalle.');
  });

  it('hides paragraphs, items, lists and blockquotes left empty', () => {
    const s = built(`
      <p>Solo contexto.</p>
      <ul><li>Nada.</li><li><span data-keep>Algo.</span></li></ul>
      <ul><li>Nada.</li></ul>
      <blockquote><p>[Imagen]</p></blockquote>`);
    const [p] = s.querySelectorAll('p');
    const [, emptyList] = s.querySelectorAll(':scope > ul');
    const [firstItem, secondItem] = s.querySelectorAll('ul:first-of-type > li');
    expect(p.classList.contains('sum-empty')).toBe(true);
    expect(firstItem.classList.contains('sum-empty')).toBe(true);
    expect(secondItem.classList.contains('sum-empty')).toBe(false);
    expect(emptyList.classList.contains('sum-empty')).toBe(true);
    expect(s.querySelector('blockquote')?.classList.contains('sum-empty')).toBe(true);
  });

  it('hides the rules around a dropped note but keeps them around a kept one', () => {
    const s = built(`
      <h2>Sección</h2>
      <p><span data-keep>Antes.</span></p>
      <hr><p>Nota descartada.</p><hr>
      <p><span data-keep>Medio.</span></p>
      <hr><p><span data-keep>Nota esencial.</span></p><hr>
      <p><span data-keep>Después.</span></p>`);
    const rules = Array.from(s.querySelectorAll('hr')).map((hr) =>
      hr.classList.contains('sum-empty'),
    );
    // The dropped note collapses to a single rule; the kept note keeps both.
    expect(rules).toEqual([true, false, false, false]);
  });

  it('swaps the full wording of <Keep short> for the short one', () => {
    const s = built(`
      <p>Intro. <span data-keep data-short><span class="keep-full">Texto largo y detallado.</span><span class="keep-short">Corto.</span></span></p>`);
    expect(s.querySelector('.keep-full')?.classList.contains('sum-drop')).toBe(true);
    expect(s.querySelector('p')?.classList.contains('sum-empty')).toBe(false);
    expect(summaryText(s)).toBe('Corto.');
  });
});
