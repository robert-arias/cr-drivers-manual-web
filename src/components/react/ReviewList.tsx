import { useMemo, useState } from 'react';
import type { StudyManifest } from '@/study/manifest';
import { chapterForSrc, questionIndex, sourceInfo } from '@/quiz/quiz';
import type { Attempt } from '@/history/history';
import NewTabIcon from './NewTabIcon';

/**
 * Every answer of a run as a ruled list. Each row is a native disclosure: shut,
 * it shows the question and the right answer; open, the options in the order
 * they were shown, which one was picked, the explanation and the source.
 */
export default function ReviewList({
  attempt,
  manifest,
}: {
  attempt: Attempt;
  manifest: StudyManifest;
}) {
  const index = useMemo(() => questionIndex(manifest), [manifest]);
  const wrong = attempt.answers.filter((a) => !a.ok).length;
  const [only, setOnly] = useState<'all' | 'failed'>('all');
  const rows = attempt.answers
    .map((a, i) => ({ a, i, q: index.get(a.id) }))
    .filter(({ a }) => only === 'all' || !a.ok);

  // Filtering only helps when the run has both kinds of answer.
  const filterable = wrong > 0 && wrong < attempt.answers.length;

  return (
    <section className="review" aria-labelledby="review-title">
      <div className="review__head">
        <h2 className="results__review-title" id="review-title">
          Repaso
        </h2>
        {filterable && (
          <div className="review__filter" role="group" aria-label="Mostrar preguntas">
            {(
              [
                ['all', 'Todas', attempt.answers.length],
                ['failed', 'Falladas', wrong],
              ] as const
            ).map(([id, label, n]) => (
              <button
                key={id}
                type="button"
                className="seg"
                aria-pressed={only === id}
                onClick={() => setOnly(id)}
              >
                {label}
                <span className="seg__count tabular">{n}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="review__hint">Tocá una pregunta para ver las opciones y la explicación.</p>

      <ol className="results__review">
        {rows.map(({ a, i, q }) => {
          const mark = (
            <span className="results__mark" data-ok={a.ok}>
              <span className="results__mark-icon" aria-hidden="true" />
              {a.ok ? 'Correcta' : a.pick === null ? 'Sin tiempo' : 'Fallada'}
            </span>
          );
          if (!q) {
            return (
              <li className="review__item" key={i}>
                <div className="results__row">
                  {mark}
                  <span className="results__body">
                    <span className="results__correct">
                      Esta pregunta ya no está en el banco de preguntas.
                    </span>
                  </span>
                </div>
              </li>
            );
          }
          const source = sourceInfo(q.src, manifest);
          const ch = chapterForSrc(q.src, manifest);
          // Show the options as they were shown; fall back to the bank's order
          // for any option id the run didn't record.
          const shown = [
            ...a.order.flatMap((id) => q.options.filter((o) => o.id === id)),
            ...q.options.filter((o) => !a.order.includes(o.id)),
          ];
          const right = q.options.find((o) => o.id === q.answer);
          return (
            <li className="review__item" key={i} data-ch={ch?.num ?? ''}>
              <details className="review__details">
                <summary className="results__row review__summary">
                  {mark}
                  <span className="results__body">
                    <span className="results__q">{q.q}</span>
                    <span className="results__correct">
                      <span className="sr-only">Respuesta correcta: </span>
                      {right?.text}
                    </span>
                  </span>
                  <svg className="review__chev" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M5 7.5l5 5 5-5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </summary>
                <div className="review__detail">
                  <ol className="review__options">
                    {shown.map((o, k) => {
                      const isAnswer = o.id === q.answer;
                      const isPicked = o.id === a.pick;
                      const cls = isAnswer ? ' option--correct' : isPicked ? ' option--wrong' : '';
                      return (
                        <li key={o.id} className={`option option--static${cls}`}>
                          <span className="option__key" aria-hidden="true">
                            {k + 1}
                          </span>
                          <span className="option__text">{o.text}</span>
                          <span className="option__mark">
                            {isAnswer && isPicked
                              ? 'Tu respuesta · Correcta'
                              : isAnswer
                                ? 'Correcta'
                                : isPicked
                                  ? 'Tu respuesta'
                                  : ''}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                  {a.pick === null && (
                    <p className="review__timeout">Se acabó el tiempo antes de responder.</p>
                  )}
                  <p className="review__why">{q.why}</p>
                  {source.href && (
                    <a
                      className="results__source"
                      href={source.href}
                      target="_blank"
                      rel="noopener"
                    >
                      Leer en el manual: {source.label}
                      <NewTabIcon />
                      <span className="sr-only"> (se abre en otra pestaña)</span>
                    </a>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
