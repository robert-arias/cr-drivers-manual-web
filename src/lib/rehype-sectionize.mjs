/**
 * rehype-sectionize — groups the flat MDX output into one <section> per `## H2`.
 *
 * Chapter prose is authored as a sequence of `## Section title` headings. This
 * plugin wraps each heading together with the content that follows it (up to the
 * next `## `) in:
 *
 *   <section class="chapter-section" data-section data-title="…" id="sec-…">
 *
 * The chapter reader uses these blocks to page through one section at a time,
 * build the outline, and mark sections as read. Without JavaScript the sections
 * simply stack and the whole chapter reads top-to-bottom.
 *
 * A <SectionParent> label inside a section is lifted above its heading, and its
 * text is recorded on the section as `data-parent`.
 */

function toText(node) {
  if (node.type === 'text') return node.value;
  if (node.children) return node.children.map(toText).join('');
  return '';
}

function isSectionParent(node) {
  return node.type === 'mdxJsxFlowElement' && node.name === 'SectionParent';
}

function slugify(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default function rehypeSectionize() {
  return (tree) => {
    const out = [];
    let current = null;

    for (const node of tree.children) {
      const isH2 = node.type === 'element' && node.tagName === 'h2';

      if (isH2) {
        if (current) out.push(current);
        const title = toText(node).trim();
        const slug = node.properties?.id || slugify(title);
        current = {
          type: 'element',
          tagName: 'section',
          properties: {
            className: ['chapter-section'],
            'data-section': '',
            'data-title': title,
            id: `sec-${slug}`,
          },
          children: [node],
        };
      } else if (current && isSectionParent(node)) {
        current.children.unshift(node);
        current.properties['data-parent'] = toText(node).trim();
      } else if (current) {
        current.children.push(node);
      } else {
        // Any content before the first heading passes through untouched.
        out.push(node);
      }
    }
    if (current) out.push(current);
    tree.children = out;
  };
}
