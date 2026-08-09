import { useEffect, useMemo, useState } from 'react';
import type { StudyManifest } from '@/lib/study';
import {
  DIFFICULTY_LABELS,
  QUIZ_CONFIG_KEY,
  buildPool,
  setName,
  shuffle,
  type QuizConfig,
} from '@/lib/quiz';
import { loadProgress, onProgress, type Progress } from '@/lib/progress';
import { loadPrefs } from '@/lib/prefs';
import { blip } from '@/lib/sound';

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
  const [scores, setScores] = useState<Progress['scores']>({});

  const sound = () => loadPrefs().sound;

  useEffect(() => {
    const sync = (p: Progress) => setScores({ ...p.scores });
    sync(loadProgress());
    return onProgress(sync);
  }, []);

  const pool = useMemo(
    () => buildPool(chapters, picked, diffs),
    [chapters, picked, diffs],
  );

  const toggleChapter = (slug: string) => {
    const on = picked.includes(slug);
    blip(on ? 470 : 640, 0.05, sound());
    setPicked(on ? picked.filter((x) => x !== slug) : [...picked, slug]);
  };
  const toggleDiff = (d: number) => {
    const on = diffs.includes(d);
    blip(on ? 470 : 640, 0.05, sound());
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
      questions: shuffle(pool),
      timerMode: timer,
    };
    sessionStorage.setItem(QUIZ_CONFIG_KEY, JSON.stringify(config));
    location.href = '/practica/examen';
  };

  const n = pool.length;
  const recent = Object.keys(scores).slice(-4).reverse();

  return (
    <>
      <p className="field-label">Capítulos</p>
      <div className="chip-row">
        {chapters.map((c) => {
          const on = picked.includes(c.slug);
          const count = c.questions.filter((q) => diffs.includes(q.d ?? 2)).length;
          return (
            <button
              key={c.slug}
              type="button"
              className="chip"
              data-on={on}
              onClick={() => toggleChapter(c.slug)}
            >
              <span className="chip__box" data-on={on}>
                <span className="chip__check" />
              </span>
              <span>Cap. {c.num} · {c.title}</span>
              <span className="chip__count">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="chip-actions">
        <button
          type="button"
          onClick={() => { blip(660, 0.05, sound()); setPicked(chapters.map((c) => c.slug)); }}
        >
          Seleccionar todos
        </button>
        <button
          type="button"
          onClick={() => { blip(430, 0.05, sound()); setPicked([]); }}
        >
          Ninguno
        </button>
      </div>

      <p className="field-label">Dificultad</p>
      <div className="chip-row">
        {[1, 2, 3].map((d) => {
          const on = diffs.includes(d);
          const count = chapters
            .filter((c) => picked.includes(c.slug))
            .flatMap((c) => c.questions)
            .filter((q) => (q.d ?? 2) === d).length;
          return (
            <button key={d} type="button" className="chip" data-on={on} onClick={() => toggleDiff(d)}>
              <span className="bars">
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

      <p className="field-label">Tiempo</p>
      <div className="chip-row chip-row--timers">
        {TIMERS.map((t) => (
          <button
            key={t.id}
            type="button"
            className="timer-chip"
            data-on={timer === t.id}
            onClick={() => { blip(620, 0.05, sound()); setTimer(t.id); }}
          >
            <span className="timer-chip__label">{t.label}</span>
            <span className="timer-chip__hint">{t.hint}</span>
          </button>
        ))}
      </div>

      <div className="practice-start">
        <button type="button" className="btn btn--primary" aria-disabled={n === 0} onClick={start}>
          Comenzar
        </button>
        <span className="practice-start__pool">
          {n === 0
            ? 'Elegí al menos un capítulo y una dificultad.'
            : `${n} ${n === 1 ? 'pregunta lista' : 'preguntas listas'}`}
        </span>
      </div>

      {recent.length > 0 && (
        <div className="recent">
          <p className="field-label">Últimos resultados</p>
          {recent.map((k) => {
            const sc = scores[k];
            const pct = sc.total ? Math.round((sc.correct / sc.total) * 100) : 0;
            const name =
              k === 'all'
                ? 'Examen completo'
                : k === 'custom'
                  ? 'Práctica personalizada'
                  : setName(k, manifest);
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
