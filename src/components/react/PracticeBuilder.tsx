import { useEffect, useMemo, useState } from 'react';
import type { StudyManifest } from '@/study/manifest';
import type { Question } from '@/study/types';
import {
  DIFFICULTY_LABELS,
  buildPool,
  countChoices,
  setName,
  shuffle,
  startQuiz,
  type QuizConfig,
} from '@/quiz/quiz';
import { matchesFilter, questionStats, type HistoryFilter } from '@/history/history';
import { useHistory } from '@/history/useHistory';
import { withBase } from '@/site/url';
import { HistoryRow } from './HistoryApp';

const TIMERS = [
  { id: 'off', label: 'Sin reloj', hint: 'A tu ritmo' },
  { id: 'count', label: 'Cronómetro', hint: 'Cuenta el tiempo' },
  { id: 'race', label: 'Contrarreloj', hint: '30 s por pregunta' },
] as const;

/** The advanced filters: what the history knows about each question. The
 * `param` is the `?preguntas=` value that preselects one (the history page
 * links to `?preguntas=falladas`). */
const FILTERS: { id: HistoryFilter; param: string; label: string; hint: string; tag: string }[] = [
  { id: 'all', param: 'todas', label: 'Todas', hint: 'Sin filtrar', tag: '' },
  {
    id: 'new',
    param: 'nuevas',
    label: 'Sin responder',
    hint: 'Las que nunca te salieron',
    tag: 'Sin responder',
  },
  {
    id: 'failed',
    param: 'falladas',
    label: 'Falladas',
    hint: 'Las que fallaste la última vez',
    tag: 'Falladas',
  },
  {
    id: 'pending',
    param: 'pendientes',
    label: 'Sin acertar',
    hint: 'Sin responder o falladas',
    tag: 'Sin acertar',
  },
];

export default function PracticeBuilder({ manifest }: { manifest: StudyManifest }) {
  const chapters = manifest.chapters;
  const [picked, setPicked] = useState<string[]>(chapters.map((c) => c.slug));
  const [diffs, setDiffs] = useState<number[]>([1, 2, 3]);
  const [timer, setTimer] = useState<'off' | 'count' | 'race'>('off');
  const [count, setCount] = useState<number | 'all'>(20);
  // What's typed in the "Otra" field; a valid number there sets the count.
  const [custom, setCustom] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [advanced, setAdvanced] = useState(false);
  const { history } = useHistory();
  const stats = useMemo(() => questionStats(history), [history]);

  // `?preguntas=falladas` (etc.) preselects a filter and opens the section.
  useEffect(() => {
    const param = new URLSearchParams(location.search).get('preguntas');
    const f = FILTERS.find((x) => x.param === param);
    if (f && f.id !== 'all') {
      setFilter(f.id);
      setAdvanced(true);
    }
  }, []);

  const passes = (q: Question, f: HistoryFilter = filter) => matchesFilter(q.id, stats, f);
  const base = useMemo(() => buildPool(chapters, picked, diffs), [chapters, picked, diffs]);
  const pool = base.filter((q) => passes(q));
  const active = FILTERS.find((f) => f.id === filter)!;

  const toggleChapter = (slug: string) => {
    const on = picked.includes(slug);
    setPicked(on ? picked.filter((x) => x !== slug) : [...picked, slug]);
  };
  const toggleDiff = (d: number) => {
    const on = diffs.includes(d);
    setDiffs(on ? diffs.filter((x) => x !== d) : [...diffs, d].sort());
  };

  const start = () => {
    if (!pool.length) return;
    const label =
      picked.length === chapters.length
        ? 'Todos los capítulos'
        : picked.length === 1
          ? setName(picked[0], manifest)
          : `${picked.length} capítulos`;
    const name =
      label +
      (diffs.length < 3 ? ` · ${diffs.map((d) => DIFFICULTY_LABELS[d]).join(' + ')}` : '') +
      (active.tag ? ` · ${active.tag}` : '');
    const config: QuizConfig = {
      set: 'custom',
      name,
      questions: shuffle(pool).slice(0, take),
      timerMode: timer,
    };
    startQuiz(config);
  };

  const n = pool.length;
  // A count the pool can't fill (or "all") takes the whole pool.
  const take = count === 'all' ? n : Math.min(count, n);
  const choices = countChoices(n);
  const recent = history.attempts.slice(-4).reverse();

  return (
    <>
      <h2 className="field-label">Capítulos</h2>
      <div className="chip-row">
        {chapters.map((c) => {
          const on = picked.includes(c.slug);
          const count = c.questions.filter((q) => diffs.includes(q.d ?? 2) && passes(q)).length;
          return (
            <button
              key={c.slug}
              type="button"
              className="chip chip--chapter"
              data-ch={c.num}
              data-on={on}
              aria-pressed={on}
              onClick={() => toggleChapter(c.slug)}
            >
              <span className="chip__num numeral" aria-hidden="true">
                {c.num}
              </span>
              <span className="chip__text">
                <span className="sr-only">Capítulo {c.num}: </span>
                {c.title}
              </span>
              <span className="chip__count">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="chip-actions">
        <button
          type="button"
          onClick={() => {
            setPicked(chapters.map((c) => c.slug));
          }}
        >
          Seleccionar todos
        </button>
        <button
          type="button"
          onClick={() => {
            setPicked([]);
          }}
        >
          Ninguno
        </button>
      </div>

      <h2 className="field-label">Dificultad</h2>
      <div className="chip-row">
        {[1, 2, 3].map((d) => {
          const on = diffs.includes(d);
          const count = chapters
            .filter((c) => picked.includes(c.slug))
            .flatMap((c) => c.questions)
            .filter((q) => (q.d ?? 2) === d && passes(q)).length;
          return (
            <button
              key={d}
              type="button"
              className="chip"
              data-on={on}
              aria-pressed={on}
              onClick={() => toggleDiff(d)}
            >
              <span className="bars" aria-hidden="true">
                {[1, 2, 3].map((k) => (
                  <span
                    key={k}
                    className="bars__bar"
                    data-on={k <= d && on}
                    data-lit={k <= d}
                    style={{ height: `${3 + k * 3}px` }}
                  />
                ))}
              </span>
              <span>{DIFFICULTY_LABELS[d]}</span>
              <span className="chip__count">{count}</span>
            </button>
          );
        })}
      </div>

      <h2 className="field-label">Cantidad</h2>
      <div className="chip-row">
        {choices.map((c) => (
          <button
            key={c}
            type="button"
            className="chip chip--count"
            data-on={take === c && !custom}
            aria-pressed={take === c && !custom}
            onClick={() => {
              setCount(c);
              setCustom('');
            }}
          >
            <span className="chip__big numeral tabular">{c}</span> <span>preguntas</span>
          </button>
        ))}
        <button
          type="button"
          className="chip chip--count"
          data-on={take === n && !custom}
          aria-pressed={take === n && !custom}
          onClick={() => {
            setCount('all');
            setCustom('');
          }}
        >
          <span>Todas</span>
          <span className="chip__count">{n}</span>
        </button>
        {n > 1 && (
          <label className="chip chip--other" data-on={!!custom}>
            <span>Otra</span>
            <input
              className="chip__input tabular"
              type="number"
              inputMode="numeric"
              min={1}
              max={n}
              placeholder={`1–${n}`}
              aria-label={`Otra cantidad, de 1 a ${n}`}
              value={custom}
              onChange={(e) => {
                const v = e.target.value;
                setCustom(v);
                const k = parseInt(v, 10);
                // Clearing the field goes back to the default.
                setCount(k > 0 ? k : 20);
              }}
            />
          </label>
        )}
      </div>

      <h2 className="field-label">Tiempo</h2>
      <div className="chip-row chip-row--timers">
        {TIMERS.map((t) => (
          <button
            key={t.id}
            type="button"
            className="timer-chip"
            data-on={timer === t.id}
            aria-pressed={timer === t.id}
            onClick={() => {
              setTimer(t.id);
            }}
          >
            <span className="timer-chip__label">{t.label}</span>
            <span className="timer-chip__hint">{t.hint}</span>
          </button>
        ))}
      </div>

      <details
        className="advanced"
        open={advanced}
        onToggle={(e) => setAdvanced(e.currentTarget.open)}
      >
        <summary className="advanced__summary">
          <h2 className="advanced__title">Opciones avanzadas</h2>
          {active.tag && <span className="advanced__tag">{active.tag}</span>}
          <svg className="advanced__chev" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M5 7.5l5 5 5-5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </summary>
        <div className="advanced__body">
          <h3 className="advanced__label" id="advanced-filter">
            Según lo que ya respondiste
          </h3>
          <p className="advanced__hint">
            {history.attempts.length
              ? 'Saltate las preguntas que ya acertaste o volvé solo a las que fallaste. Cuenta tu última respuesta a cada una en este dispositivo.'
              : 'Todavía no respondiste ninguna pregunta en este dispositivo. Estos filtros se llenan a medida que practicás.'}
          </p>
          <div
            className="chip-row chip-row--filters"
            role="group"
            aria-labelledby="advanced-filter"
          >
            {FILTERS.map((f) => {
              const k = base.filter((q) => passes(q, f.id)).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  className="timer-chip filter-chip"
                  data-on={filter === f.id}
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                >
                  <span className="filter-chip__top">
                    <span className="timer-chip__label">{f.label}</span>
                    <span className="chip__count tabular">{k}</span>
                  </span>
                  <span className="timer-chip__hint">{f.hint}</span>
                </button>
              );
            })}
          </div>
          <a className="link-plain advanced__link" href={withBase('/practica/historial')}>
            Ver tu historial
          </a>
        </div>
      </details>

      <div className="practice-start">
        <button type="button" className="btn btn--primary" aria-disabled={n === 0} onClick={start}>
          Comenzar
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M3.5 10h12M11 5l5 5-5 5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <span className="practice-start__pool">
          {n === 0
            ? base.length && filter !== 'all'
              ? `Ninguna pregunta de esta selección está en «${active.label}».`
              : 'Elegí al menos un capítulo y una dificultad.'
            : take < n
              ? `${take} preguntas al azar de ${n}`
              : `${n} ${n === 1 ? 'pregunta lista' : 'preguntas listas'}`}
        </span>
      </div>

      {recent.length > 0 && (
        <section className="recent" aria-labelledby="recent-title">
          <h2 className="field-label" id="recent-title">
            Tus últimas prácticas
          </h2>
          <ol className="history-list">
            {recent.map((a) => (
              <li key={a.id}>
                <HistoryRow attempt={a} manifest={manifest} dated />
              </li>
            ))}
          </ol>
          <a className="link-plain recent__all" href={withBase('/practica/historial')}>
            Ver todo el historial
          </a>
        </section>
      )}
    </>
  );
}
