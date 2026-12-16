import { useEffect, useMemo, useRef, useState } from 'react';
import {
  loadProgress,
  onProgress,
  markSeen,
  setSectionSeen,
  setChapterRead,
  countSeen,
  type Progress,
} from '@/progress/progress';
import { motionEnabled } from '@/prefs/prefs';
import { SummaryController } from '@/reader/summary-controller';
import { withBase } from '@/site/url';
import CountTiles from './CountTiles';

export interface SectionMeta {
  title: string;
  id: string;
  words: number;
}
export interface AdjacentChapter {
  slug: string;
  num: string;
  title: string;
}

interface Props {
  slug: string;
  num: string;
  title: string;
  blurb: string;
  sections: SectionMeta[];
  questionCount: number;
  prev: AdjacentChapter | null;
  next: AdjacentChapter | null;
  proseId: string;
}

const OVERVIEW = -1;
/* Past this many sections the pills no longer fit one row on a phone sticker,
   so they wrap into balanced rows of equal pills (see .punch--grid). */
const ROW_MAX = 12;

/** Reading time in whole minutes (≈200 words per minute, at least 1). */
const minutes = (words: number) => Math.max(1, Math.round(words / 200));

export default function ChapterReader({
  slug,
  num,
  title,
  blurb,
  sections,
  questionCount,
  prev,
  next,
  proseId,
}: Props) {
  const [index, setIndex] = useState<number>(OVERVIEW);
  const [summary, setSummary] = useState(false);
  const [seen, setSeen] = useState<Record<number, boolean>>({});
  const [teasers, setTeasers] = useState<string[]>([]);

  const proseRef = useRef<HTMLDivElement>(null);
  const sectionEls = useRef<HTMLElement[]>([]);
  const summaryCtl = useRef<SummaryController | null>(null);
  const mounted = useRef(false);
  const lastIndex = useRef<number>(OVERVIEW);

  // One-time: relocate the server-rendered prose into the article column,
  // wire up section elements, teasers, initial section from the URL.
  useEffect(() => {
    summaryCtl.current = new SummaryController(motionEnabled);

    const prose = document.getElementById(proseId);
    if (prose && proseRef.current) {
      prose.removeAttribute('id');
      proseRef.current.appendChild(prose);
    }
    const els = Array.from(proseRef.current?.querySelectorAll<HTMLElement>('[data-section]') ?? []);
    sectionEls.current = els;
    setTeasers(
      els.map((el) => {
        const p = el.querySelector('p');
        const text = (p?.textContent ?? '').trim();
        return text.length > 96 ? text.slice(0, 96).replace(/\s+\S*$/, '') + '…' : text;
      }),
    );

    // Sync seen state.
    const sync = (p: Progress) => setSeen({ ...(p.seen[slug] ?? {}) });
    sync(loadProgress());
    const off = onProgress(sync);

    // Initial section from URL: ?s=<n|last> or ?sec=<title>
    const params = new URLSearchParams(location.search);
    let start = OVERVIEW;
    const s = params.get('s');
    const sec = params.get('sec');
    if (sec) {
      const i = sections.findIndex((x) => x.title === sec);
      if (i >= 0) start = i;
    } else if (s === 'last') {
      start = sections.length - 1;
    } else if (s !== null && /^\d+$/.test(s)) {
      start = Math.min(parseInt(s, 10), sections.length - 1);
    }
    mounted.current = true;
    lastIndex.current = start;
    setIndex(start);
    if (start >= 0) markSeen(slug, start);

    return off;
  }, [proseId, slug, sections]);

  // Reflect the active section into the DOM + reset summary when it changes.
  useEffect(() => {
    if (!mounted.current) return;
    sectionEls.current.forEach((el, i) => {
      el.hidden = i !== index;
      summaryCtl.current?.reset(el, false);
    });
    setSummary(false);
    if (index >= 0) {
      markSeen(slug, index);
      window.scrollTo({ top: 0 });
      // Paging snaps one section: in from the side you're heading, one overshoot.
      const from = lastIndex.current;
      const el = sectionEls.current[index];
      if (el && from >= 0 && from !== index && motionEnabled()) {
        const dx = index > from ? 28 : -28;
        el.animate(
          [
            { transform: `translateX(${dx}px)`, opacity: 0 },
            { transform: `translateX(${dx * -0.08}px)`, opacity: 1, offset: 0.62 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 340, easing: 'cubic-bezier(.16,1,.3,1)' },
        );
      }
    }
    lastIndex.current = index;
  }, [index, slug]);

  const activeEl = () => sectionEls.current[index];

  const toggleSummary = () => {
    const el = activeEl();
    if (!el || !summaryCtl.current) return;
    const nextOn = !summary;
    setSummary(nextOn);
    if (nextOn) void summaryCtl.current.enter(el);
    else void summaryCtl.current.exit(el);
  };

  const goSection = (i: number) => {
    setIndex(i);
  };

  const total = sections.length;
  const grid = total > ROW_MAX;
  const gridCols = Math.ceil(total / Math.ceil(total / ROW_MAX));
  const seenN = countSeen(seen, total);
  const done = total > 0 && seenN >= total;
  const overview = index === OVERVIEW;
  const isLast = index === total - 1;
  // Sum of the per-section times, so the masthead total matches the track.
  const totalMin = sections.reduce((a, s) => a + minutes(s.words), 0);

  const startLabel =
    seenN === 0 ? 'Empezar capítulo' : done ? 'Releer desde el inicio' : 'Continuar';
  const startAt = () => {
    const firstUnseen = sections.findIndex((_, j) => !seen[j]);
    goSection(firstUnseen < 0 ? 0 : firstUnseen);
  };

  // --- prev / next targets --------------------------------------------------
  const prevBtn = useMemo<PagerTarget>(() => {
    if (index > 0) {
      return { label: sections[index - 1].title, onClick: () => goSection(index - 1) };
    }
    if (prev) {
      return { label: `Capítulo ${prev.num}`, href: withBase(`/capitulos/${prev.slug}?s=last`) };
    }
    return { label: 'Índice', href: withBase('/capitulos') };
  }, [index, sections, prev]);

  const nextBtn = useMemo<PagerTarget>(() => {
    if (index < total - 1) {
      return { label: sections[index + 1].title, onClick: () => goSection(index + 1) };
    }
    if (next) {
      return {
        label: `Capítulo ${next.num} · ${next.title}`,
        href: withBase(`/capitulos/${next.slug}`),
      };
    }
    return { label: 'Fin de lo publicado', disabled: true };
  }, [index, total, sections, next]);

  const toggleSectionRead = () => {
    const isSeen = !!seen[index];
    setSectionSeen(slug, index, !isSeen);
  };
  const toggleChapterRead = () => {
    setChapterRead(slug, total, !done);
  };

  const micro = `${title} · Capítulo ${num} · Licencia B1 · `.repeat(6);

  return (
    <div className="reader">
      {/* Outline rail (wide screens) */}
      <aside className="reader__outline" aria-label="Secciones del capítulo">
        <nav className="outline__nav">
          <button
            type="button"
            className="outline__item"
            aria-current={overview ? 'step' : undefined}
            onClick={() => setIndex(OVERVIEW)}
          >
            <span className="outline__dot outline__dot--plain" aria-hidden="true" />
            <span className="outline__item-title">Vista general</span>
          </button>
          {sections.map((s, j) => (
            <button
              key={s.id}
              type="button"
              className="outline__item"
              aria-current={!overview && j === index ? 'step' : undefined}
              data-seen={!!seen[j]}
              onClick={() => goSection(j)}
            >
              <span className="outline__dot" aria-hidden="true">
                {j + 1}
              </span>
              <span className="outline__item-title">
                {s.title}
                {seen[j] && <span className="sr-only"> (leída)</span>}
              </span>
            </button>
          ))}
        </nav>
        <p className="outline__count">
          {seenN} de {total} secciones leídas
        </p>
      </aside>

      <div className="reader__article">
        {/* The chapter's sticker: colour, numeral, counts, punched track */}
        <header className="sticker masthead" data-overview={overview}>
          <span className="sticker__micro" aria-hidden="true">
            <span>{micro}</span>
          </span>
          <div className="masthead__row">
            <span className="numeral masthead__num" aria-hidden="true">
              {num}
            </span>
            <span className="masthead__meta">
              <span>
                <b className="tabular">{total}</b> secciones
              </span>
              <span>
                <b className="tabular">{questionCount}</b> preguntas
              </span>
              <span>
                <b className="tabular">{totalMin}</b> min
              </span>
            </span>
          </div>
          <h1 className="masthead__title">
            <span className="sr-only">Capítulo {num}: </span>
            {title}
          </h1>
          <ol
            className={`punch masthead__track${grid ? ' punch--grid' : ''}`}
            style={{
              ['--n' as string]: total,
              ...(grid ? { ['--cols' as string]: gridCols } : {}),
            }}
            aria-label="Secciones"
          >
            {sections.map((s, j) => (
              <li key={s.id} style={{ display: 'contents' }}>
                <button
                  type="button"
                  className="punch__seg"
                  style={{ ['--w' as string]: Math.max(1, s.words) }}
                  data-seen={!!seen[j]}
                  data-here={!overview && j === index}
                  aria-current={!overview && j === index ? 'step' : undefined}
                  aria-label={`Sección ${j + 1}: ${s.title}${seen[j] ? ' (leída)' : ''}`}
                  onClick={() => goSection(j)}
                />
              </li>
            ))}
          </ol>
        </header>

        {/* Overview */}
        {overview && (
          <div className="overview">
            <p className="overview__blurb">{blurb}</p>

            <h2 className="overview__toc-label">Contenido</h2>
            <ol className="overview__list">
              {sections.map((s, j) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className="overview__item"
                    data-seen={!!seen[j]}
                    onClick={() => goSection(j)}
                  >
                    <span className="overview__item-num tabular">{j + 1}</span>
                    <span className="overview__item-body">
                      <span className="overview__item-title">{s.title}</span>
                      <span className="overview__item-teaser">{teasers[j] ?? ''}</span>
                    </span>
                    <span className="overview__item-state">
                      {seen[j] ? 'Leída' : `${minutes(s.words)} min`}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="overview__actions">
              <button type="button" className="btn btn--primary" onClick={startAt}>
                {startLabel}
                <ArrowRight />
              </button>
              <a className="btn btn--ghost" href={withBase(`/practica/examen?set=${slug}`)}>
                Ir directo a la práctica
              </a>
            </div>
          </div>
        )}

        {/* Section position */}
        {!overview && (
          <p className="reader-pos">
            <span className="reader-pos__n tabular">{index + 1}</span>
            <span>
              de {total}
              <span className="reader-pos__min"> · {minutes(sections[index]?.words ?? 0)} min</span>
            </span>
          </p>
        )}

        {/* Prose (server-rendered sections, relocated here on mount) */}
        <div
          className="prose"
          ref={proseRef}
          data-hidden={overview}
          data-summary={summary}
          hidden={overview}
        />

        {!overview && (
          <>
            <div className="section-foot">
              <button
                type="button"
                className="read-chip"
                aria-pressed={!!seen[index]}
                onClick={toggleSectionRead}
              >
                <span className="read-punch" aria-hidden="true" />
                <span className="read-chip__label">
                  {seen[index] ? 'Sección leída' : 'Marcar sección como leída'}
                </span>
              </button>
              <button type="button" className="link-plain" onClick={() => setIndex(OVERVIEW)}>
                Índice del capítulo
              </button>
            </div>

            {isLast && (
              <section className="chapter-end sticker" aria-labelledby="chapter-end-title">
                <span className="sticker__micro" aria-hidden="true">
                  <span>{`Práctica · Capítulo ${num} · `.repeat(10)}</span>
                </span>
                <h2 id="chapter-end-title">{questionCount} preguntas sobre este capítulo</h2>
                <p>
                  Respondé y vas viendo al instante si acertaste, con la explicación y el punto
                  exacto del capítulo de donde sale.
                </p>
                <CountTiles set={slug} available={questionCount} />
                <div className="chapter-end__read">
                  <button
                    type="button"
                    className="read-toggle"
                    aria-pressed={done}
                    onClick={toggleChapterRead}
                  >
                    <span className="read-punch read-punch--lg" aria-hidden="true" />
                    <span>{done ? 'Capítulo completo' : 'Marcar capítulo como leído'}</span>
                  </button>
                  <p className="chapter-end__read-hint">
                    {done
                      ? 'Todas las secciones están marcadas.'
                      : `Marca las ${total} secciones de una vez.`}
                  </p>
                </div>
              </section>
            )}

            {/* Action bar: sticks to the bottom of the screen while reading */}
            <div className="reader-bar">
              <button
                type="button"
                className="summary-switch"
                role="switch"
                aria-checked={summary}
                onClick={toggleSummary}
              >
                <span className="switch__track" aria-hidden="true">
                  <span className="switch__knob" />
                </span>
                <span className="summary-switch__text">
                  <span className="summary-switch__label">Resumen</span>
                  <span className="summary-switch__hint">
                    {summary ? 'Solo lo esencial' : 'Texto completo'}
                  </span>
                </span>
              </button>
              <Pager dir="prev" {...prevBtn} />
              <Pager dir="next" {...nextBtn} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface PagerTarget {
  label: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}
interface PagerProps extends PagerTarget {
  dir: 'prev' | 'next';
}
function Pager({ dir, label, href, onClick, disabled }: PagerProps) {
  const isNext = dir === 'next';
  const cls = isNext ? 'btn btn--primary pager pager--next' : 'btn btn--ghost pager pager--prev';
  const aria = `${isNext ? 'Siguiente' : 'Anterior'}: ${label}`;
  const inner = isNext ? (
    <>
      <span className="pager__text">
        <span className="pager__dir">Siguiente</span>
        <span className="pager__label">{label}</span>
      </span>
      <ArrowRight />
    </>
  ) : (
    <ArrowLeft />
  );
  if (disabled) {
    return (
      <span className={cls} aria-disabled="true" aria-label={aria}>
        {isNext ? <span className="pager__text">{label}</span> : <ArrowLeft />}
      </span>
    );
  }
  if (href) {
    return (
      <a className={cls} href={href} aria-label={aria}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={cls} onClick={onClick} aria-label={aria}>
      {inner}
    </button>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3.5 10h12M11 5l5 5-5 5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function ArrowLeft() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M16.5 10h-12M9 5l-5 5 5 5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
