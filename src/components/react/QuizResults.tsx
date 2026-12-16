import type { StudyManifest } from '@/study/manifest';
import {
  balancedCols,
  chapterForSrc,
  clock,
  sourceInfo,
  type Answer,
  type QuizConfig,
} from '@/quiz/quiz';
import { withBase } from '@/site/url';
import NewTabIcon from './NewTabIcon';

interface Props {
  config: QuizConfig;
  answers: Answer[];
  elapsed: number;
  manifest: StudyManifest;
  onRetry: () => void;
}

/** Rough width of "correct/total" in ems of the numeral: a wide black digit is
 * about 0.8em, and "/total" is set at 0.42em. Lets the score shrink to fit. */
const scoreEm = (correct: number, total: number) =>
  String(correct).length * 0.8 + (String(total).length + 1) * 0.28;

/** The end-of-quiz results screen: score, per-question review, and actions. */
export default function QuizResults({ config, answers, elapsed, manifest, onRetry }: Props) {
  const correct = answers.filter((a) => a.ok).length;
  const pct = answers.length ? Math.round((correct / answers.length) * 100) : 0;
  const note =
    pct >= 85
      ? 'Muy buen resultado. Con este nivel de acierto el examen teórico no debería representar un problema.'
      : pct >= 60
        ? 'Vas bien encaminado. Repasá los puntos que fallaste y volvé a intentarlo antes de pasar al siguiente capítulo.'
        : 'Conviene releer el capítulo antes de seguir. El resumen es un buen punto de partida para fijar lo esencial.';

  // A single-chapter practice wears that chapter's colour; mixed sets stay ink.
  const chapter = manifest.chapters.find((c) => c.slug === config.set);

  return (
    <main className="results" id="main" data-ch={chapter?.num ?? ''}>
      <section className="sticker results__card" aria-labelledby="results-title">
        <span className="sticker__micro" aria-hidden="true">
          <span>{`${config.name} · Resultado · `.repeat(8)}</span>
        </span>
        <p className="results__set">{config.name}</p>
        <h1 className="results__headline" id="results-title">
          <span
            className="numeral results__score tabular"
            style={{ ['--score-em' as string]: scoreEm(correct, answers.length) }}
            aria-hidden="true"
          >
            {correct}
            <span className="results__of">/{answers.length}</span>
          </span>
          <span className="results__label">
            {correct} de {answers.length} correctas
          </span>
        </h1>
        <div
          className="results__meter"
          style={{ ['--cols' as string]: balancedCols(answers.length, 20) }}
          data-dense={answers.length > 60}
          aria-hidden="true"
        >
          {answers.map((a, i) => (
            <span key={i} className="results__tick" data-ok={a.ok} />
          ))}
        </div>
        <p className="results__note">{note}</p>

        {config.timerMode !== 'off' && (
          <dl className="results__stats">
            <div>
              <dt>Tiempo total</dt>
              <dd className="tabular">{clock(elapsed)}</dd>
            </div>
            <div>
              <dt>Por pregunta</dt>
              <dd className="tabular">
                {answers.length ? clock(Math.round(elapsed / answers.length)) : '0:00'}
              </dd>
            </div>
          </dl>
        )}
      </section>

      <h2 className="results__review-title">Repaso</h2>
      <ol className="results__review">
        {answers.map((a, i) => {
          const source = sourceInfo(a.src, manifest);
          const ch = chapterForSrc(a.src, manifest);
          return (
            <li className="results__row" key={i} data-ch={ch?.num ?? ''}>
              <span className="results__mark" data-ok={a.ok}>
                <span className="results__mark-icon" aria-hidden="true" />
                {a.ok ? 'Correcta' : 'Fallada'}
              </span>
              <span className="results__body">
                <span className="results__q">{a.q}</span>
                <span className="results__correct">{a.correct}</span>
                {source.href && (
                  <a className="results__source" href={source.href} target="_blank" rel="noopener">
                    {source.label}
                    <NewTabIcon />
                    <span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                )}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="results__actions">
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          Repetir
        </button>
        <a className="btn btn--ghost" href={withBase('/practica')}>
          Otra práctica
        </a>
        <a className="link-plain" href={withBase('/capitulos')}>
          Volver al índice
        </a>
      </div>
    </main>
  );
}
