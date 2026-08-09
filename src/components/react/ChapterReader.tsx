import { useEffect, useMemo, useRef, useState } from 'react';
import {
  loadProgress,
  onProgress,
  markSeen,
  setSectionSeen,
  setChapterRead,
  type Progress,
} from '@/lib/progress';
import { loadPrefs } from '@/lib/prefs';
import { blip } from '@/lib/sound';
import { SummaryController } from '@/lib/summary-controller';

export interface SectionMeta {
  title: string;
  id: string;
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
  const [resume, setResume] = useState<{ href: string } | null>(null);

  const proseRef = useRef<HTMLDivElement>(null);
  const sectionEls = useRef<HTMLElement[]>([]);
  const summaryCtl = useRef<SummaryController | null>(null);
  const mounted = useRef(false);

  const sound = () => loadPrefs().sound;

  // One-time: relocate the server-rendered prose into the article column,
  // wire up section elements, teasers, initial section from the URL.
  useEffect(() => {
    summaryCtl.current = new SummaryController(() => loadPrefs().motion);

    const prose = document.getElementById(proseId);
    if (prose && proseRef.current) {
      prose.removeAttribute('id');
      proseRef.current.appendChild(prose);
    }
    const els = Array.from(
      proseRef.current?.querySelectorAll<HTMLElement>('[data-section]') ?? [],
    );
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
    if (params.get('from') === 'quiz') {
      setResume({ href: '/practica/examen?resume=1' });
    }
    mounted.current = true;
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
    }
  }, [index, slug]);

  const activeEl = () => sectionEls.current[index];

  const toggleSummary = () => {
    const el = activeEl();
    if (!el || !summaryCtl.current) return;
    const next = !summary;
    blip(next ? 540 : 660, 0.07, sound());
    setSummary(next);
    if (next) void summaryCtl.current.enter(el);
    else void summaryCtl.current.exit(el);
  };

  const goSection = (i: number) => {
    blip(620, 0.04, sound());
    setIndex(i);
  };

  const total = sections.length;
  const seenN = Object.keys(seen).length;
  const done = total > 0 && seenN >= total;
  const overview = index === OVERVIEW;
  const isLast = index === total - 1;

  const startLabel =
    seenN === 0 ? 'Empezar capítulo' : done ? 'Releer desde el inicio' : 'Continuar';
  const startAt = () => {
    const firstUnseen = sections.findIndex((_, j) => !seen[j]);
    goSection(firstUnseen < 0 ? 0 : firstUnseen);
  };

  // --- prev / next targets --------------------------------------------------
  const prevBtn = useMemo(() => {
    if (index > 0) {
      return { label: sections[index - 1].title, onClick: () => goSection(index - 1) };
    }
    if (prev) {
      return { label: `Capítulo ${prev.num}`, href: `/capitulos/${prev.slug}?s=last` };
    }
    return { label: 'Índice', href: '/capitulos' };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, sections, prev]);

  const nextBtn = useMemo(() => {
    if (index < total - 1) {
      return { label: sections[index + 1].title, onClick: () => goSection(index + 1) };
    }
    if (next) {
      return { label: `Capítulo ${next.num} · ${next.title}`, href: `/capitulos/${next.slug}` };
    }
    return { label: 'Fin de lo publicado', disabled: true };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, total, sections, next]);

  const toggleSectionRead = () => {
    const isSeen = !!seen[index];
    blip(isSeen ? 460 : 740, 0.07, sound());
    setSectionSeen(slug, index, !isSeen);
  };
  const toggleChapterRead = () => {
    blip(done ? 460 : 760, 0.08, sound());
    setChapterRead(slug, total, !done);
  };

  return (
    <div className="reader">
      <aside className="reader__outline">
        <p className="outline__kicker">Capítulo {num}</p>
        <p className="outline__title">{title}</p>
        <div className="outline__track">
          <div
            className="outline__track-fill"
            style={{ width: `${total ? Math.round((seenN / total) * 100) : 0}%` }}
          />
        </div>
        <p className="outline__count">
          {seenN} de {total} secciones
        </p>
        <nav className="outline__nav">
          <button
            type="button"
            className="outline__item"
            data-active={overview}
            onClick={() => setIndex(OVERVIEW)}
          >
            <span className="outline__item-num">—</span>
            <span className="outline__item-title">Vista general</span>
            <span className="outline__check" />
          </button>
          {sections.map((s, j) => (
            <button
              key={s.id}
              type="button"
              className="outline__item"
              data-active={!overview && j === index}
              data-seen={!!seen[j]}
              onClick={() => goSection(j)}
            >
              <span className="outline__item-num">{String(j + 1).padStart(2, '0')}</span>
              <span className="outline__item-title">{s.title}</span>
              <span className="outline__check">
                <span className="check-mark" />
              </span>
            </button>
          ))}
        </nav>
        <div className="outline__back">
          <a className="link-mono" href="/capitulos"><span>←</span><span>Capítulos</span></a>
        </div>
      </aside>

      <div className="reader__article">
        {resume && (
          <a className="resume-banner" href={resume.href}>
            Volver a la práctica →
          </a>
        )}

        {/* Overview chrome */}
        {overview && (
          <div className="overview">
            <p className="kicker overview__kicker">Capítulo {num}</p>
            <h1>{title}</h1>
            <p className="overview__blurb">{blurb}</p>
            <div className="overview__stats">
              <span>
                <span className="overview__stat-num">{total}</span>
                <span className="overview__stat-label">Secciones</span>
              </span>
              <span>
                <span className="overview__stat-num">{questionCount}</span>
                <span className="overview__stat-label">Preguntas</span>
              </span>
              <span>
                <span className="overview__stat-num" data-done={done}>
                  {seenN === 0 ? 'Nuevo' : done ? 'Leído' : `${seenN}/${total}`}
                </span>
                <span className="overview__stat-label">Progreso</span>
              </span>
            </div>
            <p className="overview__toc-label">Contenido</p>
            {sections.map((s, j) => (
              <button
                key={s.id}
                type="button"
                className="overview__item"
                data-seen={!!seen[j]}
                onClick={() => goSection(j)}
              >
                <span className="overview__item-num">{String(j + 1).padStart(2, '0')}</span>
                <span style={{ flex: 1 }}>
                  <span className="overview__item-title">{s.title}</span>
                  <span className="overview__item-teaser">{teasers[j] ?? ''}</span>
                </span>
                <span className="overview__item-check">
                  <span className="check-mark" />
                </span>
              </button>
            ))}
            <div className="overview__actions">
              <button type="button" className="btn btn--primary" onClick={startAt}>
                {startLabel}
              </button>
              <a className="link-plain" href={`/practica/examen?set=${slug}`}>
                Ir directo a la práctica →
              </a>
            </div>
          </div>
        )}

        {/* Section chrome (top) */}
        {!overview && (
          <>
            <div className="reader-kicker">
              <span className="reader-kicker__ch">Capítulo {num}</span>
              <span className="reader-kicker__sep">/</span>
              <span className="reader-kicker__pos">
                Sección {index + 1} de {total}
              </span>
            </div>
            <div className="summary-toggle" data-on={summary}>
              <button type="button" className="summary-toggle__btn" onClick={toggleSummary}>
                <span className="summary-toggle__switch">
                  <span className="summary-toggle__fill" />
                  <span className="summary-toggle__knob" />
                </span>
                <span className="summary-toggle__label">Resumen</span>
              </button>
              <span className="summary-toggle__hint">
                {summary ? 'Solo lo esencial' : 'Texto completo del manual'}
              </span>
            </div>
          </>
        )}

        {/* Prose (server-rendered sections, relocated here on mount) */}
        <div className="prose" ref={proseRef} data-hidden={overview} hidden={overview} />

        {/* Section chrome (bottom) */}
        {!overview && (
          <>
            {isLast && (
              <div className="chapter-end">
                <p className="chapter-end__kicker">Fin del capítulo</p>
                <h2>{questionCount} preguntas sobre este capítulo</h2>
                <p>
                  Respondé y vas viendo al instante si acertaste, con la explicación
                  y el punto exacto del capítulo de donde sale.
                </p>
                <a className="btn btn--primary" href={`/practica/examen?set=${slug}`}>
                  Practicar este capítulo
                </a>
                <div className="chapter-end__read">
                  <button type="button" className="read-toggle" onClick={toggleChapterRead}>
                    <span className="read-box" data-on={done}>
                      <span className="read-box__check" />
                    </span>
                    <span className="read-toggle__label" data-on={done}>
                      {done ? 'Capítulo completo' : 'Marcar capítulo como leído'}
                    </span>
                  </button>
                  <p className="chapter-end__read-hint">
                    {done
                      ? 'Todas las secciones están marcadas.'
                      : `Marca las ${total} secciones de una vez.`}
                  </p>
                </div>
              </div>
            )}

            <div className="section-foot">
              <button
                type="button"
                className="read-chip"
                data-on={!!seen[index]}
                onClick={toggleSectionRead}
              >
                <span className="read-box">
                  <span className="read-box__check" />
                </span>
                <span className="read-chip__label">
                  {seen[index] ? 'Sección leída' : 'Marcar sección como leída'}
                </span>
              </button>
              <button
                type="button"
                className="link-mono"
                onClick={() => setIndex(OVERVIEW)}
              >
                Índice del capítulo
              </button>
            </div>

            <div className="section-pager">
              <Pager dir="prev" {...prevBtn} />
              <Pager dir="next" {...nextBtn} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface PagerProps {
  dir: 'prev' | 'next';
  label: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}
function Pager({ dir, label, href, onClick, disabled }: PagerProps) {
  const inner = (
    <>
      <span className="section-pager__dir">{dir === 'prev' ? 'Anterior' : 'Siguiente'}</span>
      <span className="section-pager__label">{label}</span>
    </>
  );
  if (disabled) {
    return (
      <span className="section-pager__btn" data-dir={dir} aria-disabled="true">
        {inner}
      </span>
    );
  }
  if (href) {
    return (
      <a className="section-pager__btn" data-dir={dir} href={href}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className="section-pager__btn" data-dir={dir} onClick={onClick}>
      {inner}
    </button>
  );
}
