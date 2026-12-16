/**
 * Drives the "Resumen" (summary) animation on a server-rendered chapter section.
 *
 * A section's paragraphs and list items are `[data-tetris]` blocks. Inside them,
 * text wrapped in <Keep> (→ `[data-keep]`) is essential; everything else is
 * "droppable". Entering summary mode:
 *   redact  — droppable fragments turn into black boxes (staggered)
 *   erase   — they fade out
 *   drop    — they collapse; the surviving blocks close up together (FLIP)
 * Figures and quotes are hidden wholesale. Exiting runs it backwards: the
 * blocks open up with the returning text invisible, it comes back as boxes,
 * and the boxes turn back into text.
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

/** Everything that holds a place in the section's flow, and so has to move
 * with the text rather than jump (headings and rules included). */
const MOVERS = 'p, li, hr, h3, h4, h5, h6, table, pre, [data-figure], [data-quote]';

/** One curve per direction, shared by every block in a move. */
const FALL = 'cubic-bezier(.6,.02,.9,.16)';
const OPEN = 'cubic-bezier(.16,1,.3,1)';
const MOVE_MS = 300;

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
    return Array.from(section.querySelectorAll<HTMLElement>(MOVERS));
  }

  /** Bumped by every enter/exit/reset, so a run that was overtaken stops. */
  private runs = new WeakMap<HTMLElement, number>();

  private nextRun(section: HTMLElement): number {
    const run = (this.runs.get(section) ?? 0) + 1;
    this.runs.set(section, run);
    return run;
  }

  private isCurrent(section: HTMLElement, run: number): boolean {
    return this.runs.get(section) === run;
  }

  /**
   * Apply a layout change (text dropped or restored) and slide the blocks that
   * stay visible from where they were to where they land (FLIP).
   *
   * - The scroll is settled first: the first block that was on screen and stays
   *   visible keeps its place, clamped to the new page length. Only then are
   *   end positions measured, so each slide starts where the block really was.
   * - Every block moves at once, on one curve. With the same timing for all,
   *   the gap between two blocks only goes from its old size to its new one, so
   *   text never passes over other text. (A staggered cascade let one block
   *   reach a place the next one hadn't left yet.)
   * - A nested block (a paragraph in a list item) moves by its own share only,
   *   since it already rides along with its parent.
   * - Blocks that appear or disappear are not moved here; the phases fade them.
   */
  private relayout(section: HTMLElement, change: () => void, easing: string): void {
    const els = this.targets(section);
    els.forEach((el) => el.getAnimations?.().forEach((a) => a.cancel()));
    const before = els.map((el) => el.getBoundingClientRect());
    const shownBefore = els.map((el) => el.offsetParent !== null);
    const vh = window.innerHeight;

    change();

    const shown = els.map((el) => el.offsetParent !== null);
    const stays = els.map((_, i) => shown[i] && shownBefore[i]);
    const anchor = els.findIndex((_, i) => stays[i] && before[i].bottom > 0 && before[i].top < vh);
    if (anchor >= 0) {
      const drift = els[anchor].getBoundingClientRect().top - before[anchor].top;
      const max = document.documentElement.scrollHeight - vh;
      const y = Math.min(Math.max(window.scrollY + drift, 0), Math.max(max, 0));
      if (Math.abs(y - window.scrollY) >= 1) window.scrollTo(0, y);
    }

    if (!this.motionOn()) return;
    const delta = new Map<HTMLElement, number>();
    els.forEach((el, i) => {
      if (stays[i]) delta.set(el, before[i].top - el.getBoundingClientRect().top);
    });
    els.forEach((el, i) => {
      const d = delta.get(el);
      if (d === undefined) return;
      // Nearest moving ancestor inside the section: move relative to it.
      let parent = el.parentElement;
      while (parent && parent !== section && !delta.has(parent)) parent = parent.parentElement;
      const own = d - (parent && parent !== section ? (delta.get(parent) ?? 0) : 0);
      if (Math.abs(own) < 2) return;
      // Off screen before and after: nothing to see.
      const now = el.getBoundingClientRect();
      const seen = (r: DOMRect) => r.bottom > 0 && r.top < vh;
      if (!seen(before[i]) && !seen(now)) return;
      el.animate(
        [
          { transform: `translateY(${own}px)` },
          { transform: `translateY(${own * 0.05}px)`, offset: 0.86 },
          { transform: 'none' },
        ],
        { duration: MOVE_MS, easing, fill: 'backwards' },
      );
    });
  }

  /** Enter summary mode: redact, erase, then the kept blocks close up. */
  async enter(section: HTMLElement): Promise<void> {
    this.build(section);
    const run = this.nextRun(section);
    if (!this.motionOn()) {
      this.relayout(section, () => section.setAttribute('data-mode', 'summary'), FALL);
      return;
    }
    section.setAttribute('data-phase', 'redact');
    await wait(560);
    if (!this.isCurrent(section, run)) return;
    section.setAttribute('data-phase', 'erase');
    await wait(260);
    if (!this.isCurrent(section, run)) return;
    this.relayout(
      section,
      () => {
        section.setAttribute('data-mode', 'summary');
        section.removeAttribute('data-phase');
      },
      FALL,
    );
  }

  /**
   * Exit summary mode, the same steps in reverse: the kept blocks open up with
   * the returning text in place but invisible (the erase phase), it comes back
   * as redaction bars, and the bars turn back into text.
   */
  async exit(section: HTMLElement): Promise<void> {
    this.build(section);
    const run = this.nextRun(section);
    if (!this.motionOn()) {
      this.relayout(
        section,
        () => {
          section.removeAttribute('data-mode');
          section.removeAttribute('data-phase');
        },
        OPEN,
      );
      return;
    }
    this.relayout(
      section,
      () => {
        section.removeAttribute('data-mode');
        section.setAttribute('data-phase', 'erase');
      },
      OPEN,
    );
    await wait(MOVE_MS + 20);
    if (!this.isCurrent(section, run)) return;
    section.setAttribute('data-phase', 'redact');
    await wait(380);
    if (!this.isCurrent(section, run)) return;
    section.removeAttribute('data-phase');
  }

  /** Apply a mode with no animation (e.g. when switching sections). */
  reset(section: HTMLElement, summary: boolean): void {
    this.build(section);
    this.nextRun(section);
    this.targets(section).forEach((el) => el.getAnimations?.().forEach((a) => a.cancel()));
    section.removeAttribute('data-phase');
    if (summary) section.setAttribute('data-mode', 'summary');
    else section.removeAttribute('data-mode');
  }
}
