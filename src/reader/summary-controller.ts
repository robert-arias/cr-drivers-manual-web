/**
 * Drives the "Resumen" (summary) animation on a server-rendered chapter section.
 *
 * A section's paragraphs and list items are `[data-tetris]` blocks. Inside them,
 * text wrapped in <Keep> (→ `[data-keep]`) is essential; everything else is
 * "droppable". Entering summary mode:
 *   redact  — droppable fragments turn into black boxes (staggered)
 *   erase   — they fade out
 *   drop    — they collapse; surviving blocks fall into place (FLIP), Tetris-like
 * Figures and quotes are hidden wholesale. Exiting reverses it.
 *
 * Blocks nested inside a block (a sub-list, or the paragraphs of a loose list
 * item) are filtered on their own, never dropped wholesale by their parent.
 * Blocks with nothing left to show (and the rules that framed them) are hidden.
 * A <Keep short="…"> redacts its full wording and shows the short one instead.
 *
 * The animation is pure DOM/WAAPI work (React owns the chrome, not the prose).
 */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isKeep(node: Node): boolean {
  return node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).hasAttribute('data-keep');
}

/** Block-level children are filtered on their own pass, not as a fragment of their parent. */
const STRUCTURAL = new Set([
  'P',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'TABLE',
  'PRE',
  'DIV',
  'FIGURE',
  'HR',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
]);

function isStructural(node: Node): boolean {
  return node.nodeType === Node.ELEMENT_NODE && STRUCTURAL.has((node as HTMLElement).tagName);
}

/** Containers whose visibility follows their contents. Everything else always shows. */
const FILTERED = new Set(['P', 'LI', 'UL', 'OL', 'BLOCKQUOTE']);

export class SummaryController {
  private built = new WeakSet<HTMLElement>();

  constructor(private motionOn: () => boolean) {}

  /** Split each block into keep/drop spans (idempotent per section). */
  build(section: HTMLElement): void {
    if (this.built.has(section)) return;
    this.built.add(section);
    section.querySelectorAll<HTMLElement>('p, li').forEach((block) => this.wrapBlock(block));
    // <Keep short="…">: the full wording is redacted and erased like dropped text.
    section.querySelectorAll<HTMLElement>('[data-short] > .keep-full').forEach((full, i) => {
      full.classList.add('sum-drop');
      full.style.setProperty('--i', String(i));
    });
    this.markEmpty(section);
  }

  /** Does this element still show something in summary mode? */
  private survives(el: HTMLElement): boolean {
    if (el.hasAttribute('data-figure') || el.hasAttribute('data-quote')) return false;
    if (!FILTERED.has(el.tagName)) return true;
    if (el.tagName === 'P' || el.tagName === 'LI') {
      for (const child of Array.from(el.childNodes)) {
        if (child.nodeType !== Node.ELEMENT_NODE) continue;
        const c = child as HTMLElement;
        if (c.classList.contains('sum-keep') && (c.textContent || '').trim()) return true;
        if (isStructural(c) && this.survives(c)) return true;
      }
      return false;
    }
    // UL / OL / BLOCKQUOTE: visible if any element inside it is.
    return Array.from(el.children).some((c) => this.survives(c as HTMLElement));
  }

  /** Flag blocks that would be empty in summary mode, plus orphaned rules. */
  private markEmpty(section: HTMLElement): void {
    section.querySelectorAll<HTMLElement>('p, li, ul, ol, blockquote').forEach((el) => {
      if (!this.survives(el)) el.classList.add('sum-empty');
    });
    // A rule (---) framing a note that was dropped would leave two rules in a
    // row, or one dangling next to a heading or the section's edge.
    const visible = Array.from(section.children).filter(
      (c) => c.tagName === 'HR' || this.survives(c as HTMLElement),
    );
    visible.forEach((el, i) => {
      if (el.tagName !== 'HR') return;
      const prev = visible
        .slice(0, i)
        .reverse()
        .find((x) => !x.classList.contains('sum-empty'));
      const next = visible[i + 1];
      const dangling = !prev || prev.tagName === 'HR';
      const closesNothing = !next || next.tagName === 'HR' || /^H[1-6]$/.test(next.tagName);
      if (dangling || closesNothing) el.classList.add('sum-empty');
    });
  }

  private wrapBlock(block: HTMLElement): void {
    const nodes = Array.from(block.childNodes);
    const frags = nodes.map((node) => {
      if (isKeep(node)) return { node, keep: true, ws: false };
      // Nested blocks (sub-lists, paragraphs of a loose list item) stay as they are.
      if (isStructural(node)) return { node, keep: true, ws: true };
      if (node.nodeType === Node.TEXT_NODE) {
        const t = node.textContent || '';
        if (/^\s*$/.test(t)) return { node, keep: true, ws: true };
        return { node, keep: false, ws: false };
      }
      return { node, keep: false, ws: false };
    });

    const out = document.createDocumentFragment();
    frags.forEach((f, k) => {
      if (f.keep) {
        if (isKeep(f.node)) {
          (f.node as HTMLElement).classList.add('sum-keep');
        }
        out.appendChild(f.node);
        return;
      }
      // Preserve a single space where a dropped run separated two kept fragments.
      const prevKept = frags.slice(0, k).some((x) => x.keep && !x.ws);
      const nextKept = frags.slice(k + 1).find((x) => x.keep && !x.ws);
      const nextText = nextKept ? nextKept.node.textContent || '' : '';
      const startsPunct = /^\s*[.,;:!?)\]»…]/.test(nextText);
      const txt = f.node.textContent || '';
      if (prevKept && nextKept && !startsPunct && /(^\s|\s$)/.test(txt)) {
        const gap = document.createElement('span');
        gap.className = 'sum-gap';
        gap.textContent = ' ';
        out.appendChild(gap);
      }
      const span = document.createElement('span');
      span.className = 'sum-drop';
      span.style.setProperty('--i', String(k));
      span.appendChild(f.node.nodeType === Node.TEXT_NODE ? document.createTextNode(txt) : f.node);
      out.appendChild(span);
    });

    block.textContent = '';
    block.appendChild(out);
  }

  private targets(section: HTMLElement): HTMLElement[] {
    return Array.from(section.querySelectorAll<HTMLElement>('p, li, [data-figure], [data-quote]'));
  }

  private measure(section: HTMLElement): number[] {
    return this.targets(section).map((el) => el.getBoundingClientRect().top);
  }

  private flip(section: HTMLElement, prev: number[]): void {
    const els = this.targets(section);
    let k = 0;
    els.forEach((el, i) => {
      if (prev[i] === undefined || el.offsetParent === null) return;
      const delta = prev[i] - el.getBoundingClientRect().top;
      if (Math.abs(delta) < 2) return;
      el.animate(
        [
          { transform: `translateY(${delta}px)` },
          { transform: `translateY(${delta * 0.05}px)`, offset: 0.86 },
          { transform: 'none' },
        ],
        {
          duration: 300,
          delay: k * 65,
          easing: 'cubic-bezier(.6,.02,.9,.16)',
          fill: 'backwards',
        },
      );
      k++;
    });
  }

  /** Enter summary mode. Returns when the animation has settled. */
  async enter(section: HTMLElement): Promise<void> {
    this.build(section);
    if (!this.motionOn()) {
      section.setAttribute('data-mode', 'summary');
      return;
    }
    section.setAttribute('data-phase', 'redact');
    await wait(560);
    section.setAttribute('data-phase', 'erase');
    await wait(260);
    const prev = this.measure(section);
    section.setAttribute('data-mode', 'summary');
    section.removeAttribute('data-phase');
    this.flip(section, prev);
  }

  /** Exit summary mode, restoring the full text. */
  async exit(section: HTMLElement): Promise<void> {
    this.build(section);
    if (!this.motionOn()) {
      section.removeAttribute('data-mode');
      section.removeAttribute('data-phase');
      return;
    }
    const prev = this.measure(section);
    section.removeAttribute('data-mode');
    section.removeAttribute('data-phase');
    this.flip(section, prev);
  }

  /** Apply a mode with no animation (e.g. when switching sections). */
  reset(section: HTMLElement, summary: boolean): void {
    this.build(section);
    section.removeAttribute('data-phase');
    if (summary) section.setAttribute('data-mode', 'summary');
    else section.removeAttribute('data-mode');
  }
}
