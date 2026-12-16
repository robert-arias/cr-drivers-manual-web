import { useMemo, useState } from 'react';
import type { StudyManifest } from '@/study/manifest';
import {
  DIFFICULTY_LABELS,
  QUIZ_CONFIG_KEY,
  buildPool,
  countChoices,
  setName,
  shuffle,
  type QuizConfig,
} from '@/quiz/quiz';
import { useProgress } from '@/progress/useProgress';
import { withBase } from '@/site/url';

const TIMERS = [
  { id: 'off', label: 'Sin reloj', hint: 'A tu ritmo' },
  { id: 'count', label: 'Cronómetro', hint: 'Cuenta el tiempo' },
  { id: 'race', label: 'Contrarreloj', hint: '30 s por pregunta' },
] as const;

export default function PracticeBuilder({ manifest }: { manifest: StudyManifest }) {
  const chapters = manifest.chapters;
  const [picked, setPicked] = useState<string[]>(chapters.map((c) => c.slug));
  const [diffs, setDiffs] = useState<number[]>([1, 2, 3]);
  const [timer, setTimer] = useState<'off' | 'count' | 'race'>('off');
  const [count, setCount] = useState<number | 'all'>(20);
  // What's typed in the "Otra" field; a valid number there sets the count.
  const [custom, setCustom] = useState('');
  const scores = useProgress().scores;

  const pool = useMemo(() => buildPool(chapters, picked, diffs), [chapters, picked, diffs]);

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
      label + (diffs.length < 3 ? ` · ${diffs.map((d) => DIFFICULTY_LABELS[d]).join(' + ')}` : '');
    const config: QuizConfig = {
      set: 'custom',
      name,
      questions: shuffle(pool).slice(0, take),
      timerMode: timer,
    };
    sessionStorage.setItem(QUIZ_CONFIG_KEY, JSON.stringify(config));
    location.href = withBase('/practica/examen');
  };

  const n = pool.length;
  // A count the pool can't fill (or "all") takes the whole pool.
  const take = count === 'all' ? n : Math.min(count, n);
  const choices = countChoices(n);
  const recent = Object.keys(scores).slice(-4).reverse();

  return (
    <>
      <h2 className="field-label">Capítulos</h2>
      <div className="chip-row">
        {chapters.map((c) => {
          const on = picked.includes(c.slug);
          const count = c.questions.filter((q) => diffs.includes(q.d ?? 2)).length;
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
            .filter((q) => (q.d ?? 2) === d).length;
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
            ? 'Elegí al menos un capítulo y una dificultad.'
            : take < n
              ? `${take} preguntas al azar de ${n}`
              : `${n} ${n === 1 ? 'pregunta lista' : 'preguntas listas'}`}
        </span>
      </div>

      {recent.length > 0 && (
        <div className="recent">
          <h2 className="field-label">Últimos resultados</h2>
          {recent.map((k) => {
            const sc = scores[k];
            const pct = sc.total ? Math.round((sc.correct / sc.total) * 100) : 0;
            // setName already maps 'all'/'custom' to their labels.
            const name = setName(k, manifest);
            return (
              <div className="recent__row" key={k}>
                <span className="recent__name">{name}</span>
                <span
                  className="recent__score"
                  data-tier={pct >= 80 ? 'good' : pct >= 60 ? 'ok' : 'low'}
                >
                  {sc.correct}/{sc.total} · {pct}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
