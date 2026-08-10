import type { StudyManifest } from '@/lib/study';
import { clock, sourceInfo, type Answer, type QuizConfig } from '@/lib/quiz';

interface Props {
  config: QuizConfig;
  answers: Answer[];
  elapsed: number;
  manifest: StudyManifest;
  onRetry: () => void;
}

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

  return (
    <main className="results">
      <p className="kicker">{config.name}</p>
      <h1 className="results__headline">
        {correct} de {answers.length} correctas
      </h1>
      <p className="results__note">{note}</p>

      {config.timerMode !== 'off' && (
        <div className="results__stats">
          <span>
            <span className="results__stat-num">{clock(elapsed)}</span>
            <span className="results__stat-label">Tiempo total</span>
          </span>
          <span>
            <span className="results__stat-num">
              {answers.length ? clock(Math.round(elapsed / answers.length)) : '0:00'}
            </span>
            <span className="results__stat-label">Por pregunta</span>
          </span>
        </div>
      )}

      <div className="results__review">
        {answers.map((a, i) => {
          const source = sourceInfo(a.src, manifest);
          return (
            <div className="results__row" key={i}>
              <span
                className="results__mark"
                style={{ color: a.ok ? 'var(--green)' : 'var(--red)' }}
              >
                {a.ok ? 'Correcta' : 'Fallada'}
              </span>
              <span className="results__body">
                <span className="results__q">{a.q}</span>
                <span className="results__correct">{a.correct}</span>
                {source.href && (
                  <a className="results__source" href={source.href}>
                    {source.label} →
                  </a>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <div className="results__actions">
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          Repetir
        </button>
        <a className="btn btn--ghost" href="/practica">
          Otra práctica
        </a>
        <a className="results__index" href="/capitulos">
          Volver al índice
        </a>
      </div>
    </main>
  );
}
