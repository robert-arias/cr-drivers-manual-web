import { describe, it, expect } from 'vitest';
import remarkKeep from './remark-keep.mjs';

// Minimal mdast builders. The trees mirror what MDX hands to remark plugins
// after it has "unravelled" JSX-only paragraphs.
const text = (value: string) => ({ type: 'text', value });
const flowKeep = (children: unknown[], attributes: unknown[] = []) => ({
  type: 'mdxJsxFlowElement',
  name: 'Keep',
  attributes,
  children,
});
const textKeep = (children: unknown[], attributes: unknown[] = []) => ({
  type: 'mdxJsxTextElement',
  name: 'Keep',
  attributes,
  children,
});
const para = (...children: unknown[]) => ({ type: 'paragraph', children });
const item = (...children: unknown[]) => ({ type: 'listItem', spread: false, children });
const list = (...children: unknown[]) => ({
  type: 'list',
  ordered: false,
  spread: false,
  children,
});
const root = (...children: unknown[]) => ({ type: 'root', children });

const run = (tree: ReturnType<typeof root>) => {
  remarkKeep()(tree);
  return tree;
};

describe('remark-keep', () => {
  it('puts a whole-paragraph <Keep> back inside a paragraph', () => {
    const tree = run(root(flowKeep([text('Esencial.')]), flowKeep([text('Otra.')])));
    expect(tree.children).toEqual([
      para(textKeep([text('Esencial.')])),
      para(textKeep([text('Otra.')])),
    ]);
  });

  it('carries attributes such as short over to the inline <Keep>', () => {
    const short = { type: 'mdxJsxAttribute', name: 'short', value: 'Corto.' };
    const tree = run(root(flowKeep([text('Largo.')], [short])));
    expect(tree.children).toEqual([para(textKeep([text('Largo.')], [short]))]);
  });

  it('handles an unravelled <Keep> inside a list item', () => {
    const tree = run(root(list(item(flowKeep([text('Punto.')])))));
    expect(tree.children).toEqual([list(item(para(textKeep([text('Punto.')]))))]);
  });

  it('unwraps a block <Keep> and keeps every paragraph inside it', () => {
    const heading = { type: 'heading', depth: 3, children: [text('Grupo')] };
    const tree = run(
      root(
        flowKeep([
          heading,
          list(item(para(text('Uno.'))), item(para(text('Dos.')))),
          para(text('Cierre.')),
        ]),
      ),
    );
    expect(tree.children).toEqual([
      heading,
      list(item(para(textKeep([text('Uno.')]))), item(para(textKeep([text('Dos.')])))),
      para(textKeep([text('Cierre.')])),
    ]);
  });

  it('flattens inline <Keep> inside a block <Keep> instead of nesting', () => {
    const tree = run(root(flowKeep([para(text('A '), textKeep([text('B')]), text(' C'))])));
    expect(tree.children).toEqual([para(textKeep([text('A '), text('B'), text(' C')]))]);
  });

  it('leaves inline <Keep> in ordinary paragraphs untouched', () => {
    const original = para(text('Contexto. '), textKeep([text('Esencial.')]));
    const tree = run(root(structuredClone(original)));
    expect(tree.children).toEqual([original]);
  });
});
