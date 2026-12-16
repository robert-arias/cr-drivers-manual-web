/**
 * remark-keep — normalises <Keep> so the Resumen (summary) mode can rely on one
 * shape: an inline <Keep> inside a paragraph or list item.
 *
 * Two authoring forms would otherwise break it:
 *
 * 1. A whole paragraph wrapped on its own line:
 *
 *      <Keep>Una oración esencial.</Keep>
 *
 *    MDX "unravels" a paragraph that holds only JSX, so this renders as a bare
 *    <span> with no <p>: consecutive kept paragraphs run together on one line.
 *    We put the paragraph back: <p><Keep>…</Keep></p>.
 *
 * 2. A block wrapped around several paragraphs or a whole list:
 *
 *      <Keep>
 *
 *      - Punto uno.
 *      - Punto dos.
 *
 *      </Keep>
 *
 *    The summary filter only looks at a paragraph's or list item's own inline
 *    children, so the items inside would all be dropped. We unwrap the block
 *    and wrap the content of every paragraph inside it in its own inline <Keep>.
 *
 * Headings, tables and other blocks inside a block <Keep> are left as they are:
 * the reader always shows them.
 */

const BLOCK_TYPES = new Set([
  'paragraph',
  'heading',
  'list',
  'listItem',
  'blockquote',
  'table',
  'code',
  'thematicBreak',
  'html',
  'mdxJsxFlowElement',
  'mdxFlowExpression',
  'mdxjsEsm',
]);

const isKeep = (node) =>
  (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && node.name === 'Keep';

const inlineKeep = (attributes, children) => ({
  type: 'mdxJsxTextElement',
  name: 'Keep',
  attributes,
  children,
});

/** Replace any inline <Keep> inside `nodes` with its children (no nesting). */
function flattenKeeps(nodes) {
  return nodes.flatMap((n) => (isKeep(n) ? flattenKeeps(n.children ?? []) : [n]));
}

/** Wrap the content of every paragraph under `node` in one inline <Keep>. */
function keepAllParagraphs(node) {
  if (node.type === 'paragraph') {
    node.children = [inlineKeep([], flattenKeeps(node.children ?? []))];
    return;
  }
  if (node.type === 'table' || node.type === 'code') return;
  for (const child of node.children ?? []) keepAllParagraphs(child);
}

/** Rewrite one flow-level <Keep> into the nodes that replace it. */
function normalise(keep) {
  const children = keep.children ?? [];
  const hasBlocks = children.some((c) => BLOCK_TYPES.has(c.type));
  if (!hasBlocks) {
    // Form 1: phrasing only → a real paragraph holding an inline <Keep>.
    return [{ type: 'paragraph', children: [inlineKeep(keep.attributes ?? [], children)] }];
  }
  // Form 2: block content → unwrap and keep each paragraph inside it.
  for (const child of children) keepAllParagraphs(child);
  return children;
}

function walk(node) {
  if (!node.children) return;
  // Post-order: inner <Keep> blocks are normalised before their parents.
  for (const child of node.children) walk(child);
  node.children = node.children.flatMap((child) =>
    child.type === 'mdxJsxFlowElement' && child.name === 'Keep' ? normalise(child) : [child],
  );
}

export default function remarkKeep() {
  return (tree) => walk(tree);
}
