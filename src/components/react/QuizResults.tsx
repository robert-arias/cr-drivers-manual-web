import { useState } from 'react';
import type { StudyManifest } from '@/study/manifest';
import {
  balancedCols,
  clock,
  failedSetName,
  questionsByIds,
  startQuiz,
  type QuizConfig,
} from '@/quiz/quiz';
import { attemptScore, deleteAttempt, type Attempt } from '@/history/history';
import { whenLabel } from '@/history/format';
import { withBase } from '@/site/url';
import ReviewList from './ReviewList';

interface Props {
  attempt: Attempt;
  manifest: StudyManifest;
  /** 'quiz': the screen right after a quiz; 'history': a saved run reopened. */
  from: 'quiz' | 'history';
  /** Run the same set again in place (quiz only). */
  onRetry?: () => void;
}

/** Rough width of "correct/total" in ems of the numeral: a wide black digit is
 * about 0.8em, and "/total" is set at 0.42em. Lets the score shrink to fit. */
const scoreEm = (correct: number, total: number) =>
  String(correct).length * 0.8 + (String(total).length + 1) * 0.28;

/** A quiz run: score card, question-by-question review, and what to do next. */
export default function QuizResults({ attempt, manifest, from, onRetry }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { correct, answered, total } = attemptScore(attempt);
  const unfinished = !attempt.done && answered < total;
  const pct = answered ? Math.round((correct / answered) * 100) : 0;
  const failedIds = attempt.answers.filter((a) => !a.ok).map((a) => a.id);
  const failed = questionsByIds(failedIds, manifest);
  const note =
    pct >= 85
      ? 'Muy buen resultado. Con este nivel de acierto el examen teórico no debería representar un problema.'
      : pct >= 60
        ? 'Vas bien encaminado. Repasá los puntos que fallaste y volvé a intentarlo antes de pasar al siguiente capítulo.'
        : 'Conviene releer el capítulo antes de seguir. El resumen es un buen punto de partida para fijar lo esencial.';

  // A single-chapter practice wears that chapter's colour; mixed sets stay ink.
  const chapter = manifest.chapters.find((c) => c.slug === attempt.set);

  const practiseFailed = () =>
    startQuiz({
      set: 'custom',
      name: failedSetName(attempt.name),
      questions: failed,
      timerMode: attempt.timerMode,
    });

  const repeat = () => {
    if (onRetry) return onRetry();
    const config: QuizConfig = {
      set: attempt.set,
      name: attempt.name,
      questions: questionsByIds(attempt.questions, manifest),
      timerMode: attempt.timerMode,
    };
    if (config.questions.length) startQuiz(config);
  };

  const remove = () => {
    deleteAttempt(attempt.id);
    location.assign(withBase('/practica/historial'));
  };

  return (
    <main className="results" id="main" data-ch={chapter?.num ?? ''}>
      <section className="sticker results__card" aria-labelledby="results-title">
        <span className="sticker__micro" aria-hidden="true">
          <span>{`${attempt.name} · Resultado · `.repeat(8)}</span>
        </span>
        <p className="results__set">
          {attempt.name}
          {from === 'history' && <span className="results__when"> · {whenLabel(attempt.at)}</span>}
        </p>
        <h1 className="results__headline" id="results-title">
          <span
            className="numeral results__score tabular"
            style={{ ['--score-em' as string]: scoreEm(correct, answered) }}
            aria-hidden="true"
          >
            {correct}
            <span className="results__of">/{answered}</span>
          </span>
          <span className="results__label">
            {correct} de {answered} correctas
          </span>
        </h1>
        <div
          className="results__meter"
          style={{ ['--cols' as string]: balancedCols(total, 20) }}
          data-dense={total > 60}
          aria-hidden="true"
        >
          {attempt.questions.map((_, i) => {
            const a = attempt.answers[i];
            return <span key={i} className="results__tick" data-ok={a ? a.ok : 'none'} />;
          })}
        </div>
        <p className="results__note">
          {unfinished
            ? `No terminaste esta práctica: respondiste ${answered} de ${total} preguntas.`
            : note}
        </p>

        {attempt.timerMode !== 'off' && (
          <dl className="results__stats">
            <div>
              <dt>Tiempo total</dt>
              <dd className="tabular">{clock(attempt.elapsed)}</dd>
            </div>
            <div>
              <dt>Por pregunta</dt>
              <dd className="tabular">
                {answered ? clock(Math.round(attempt.elapsed / answered)) : '0:00'}
              </dd>
            </div>
          </dl>
        )}
      </section>

      <ReviewList attempt={attempt} manifest={manifest} />

      <div className="results__actions">
        {failed.length > 0 && (
          <button type="button" className="btn btn--primary" onClick={practiseFailed}>
            {failed.length === 1
              ? 'Practicar la fallada'
              : `Practicar las ${failed.length} falladas`}
          </button>
        )}
        <button
          type="button"
          className={`btn ${failed.length ? 'btn--ghost' : 'btn--primary'}`}
          onClick={repeat}
        >
          {from === 'quiz' ? 'Repetir' : 'Repetir esta práctica'}
        </button>
        <span className="results__links">
          {from === 'quiz' ? (
            <>
              <a className="link-plain" href={withBase('/practica')}>
                Otra práctica
              </a>
              <a className="link-plain" href={withBase('/practica/historial')}>
                Tu historial
              </a>
            </>
          ) : (
            <>
              <a className="link-plain" href={withBase('/practica/historial')}>
                Volver al historial
              </a>
              {confirmDelete ? (
                <span className="confirm" role="group" aria-label="Confirmar borrado">
                  <span className="confirm__ask">¿Borrar esta práctica?</span>
                  <button type="button" className="confirm__yes" onClick={remove}>
                    Sí, borrar
                  </button>
                  <button
                    type="button"
                    className="link-plain"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancelar
                  </button>
                </span>
              ) : (
                <button type="button" className="link-plain" onClick={() => setConfirmDelete(true)}>
                  Borrar del historial
                </button>
              )}
            </>
          )}
        </span>
      </div>
    </main>
  );
}
