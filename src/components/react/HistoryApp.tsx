import { useState } from 'react';
import type { StudyManifest } from '@/study/manifest';
import { attemptScore, clearHistory, questionStats, type Attempt } from '@/history/history';
import { dayLabel, timeLabel, whenLabel } from '@/history/format';
import { useHistory } from '@/history/useHistory';
import { clock } from '@/quiz/quiz';
import { withBase } from '@/site/url';

const TIMER_LABELS = { off: '', count: 'Cronómetro', race: 'Contrarreloj' } as const;

/** Past runs grouped by day (newest first), plus what they add up to. */
export default function HistoryApp({ manifest }: { manifest: StudyManifest }) {
  const { history } = useHistory({ immediate: true });
  const [confirmClear, setConfirmClear] = useState(false);

  const attempts = [...history.attempts].reverse();
  if (!attempts.length) {
    return (
      <div className="history-empty island-in">
        <h2 className="history-empty__title">Todavía no hay prácticas guardadas.</h2>
        <p className="history-empty__text">
          Cada práctica que hagás queda acá con tus respuestas, para que la repasés cuando querás.
        </p>
        <a className="btn btn--primary" href={withBase('/practica')}>
          Ir a la práctica
        </a>
      </div>
    );
  }

  const stats = questionStats(history);
  const bank = manifest.chapters.flatMap((c) => c.questions);
  const answered = bank.filter((q) => stats[q.id]).length;
  const failed = bank.filter((q) => stats[q.id] && !stats[q.id].ok).length;

  const days: { label: string; items: Attempt[] }[] = [];
  for (const a of attempts) {
    const label = dayLabel(a.at);
    const last = days.at(-1);
    if (last?.label === label) last.items.push(a);
    else days.push({ label, items: [a] });
  }

  return (
    <div className="island-in">
      {failed > 0 && (
        <a className="history-cta sticker" href={withBase('/practica?preguntas=falladas')}>
          <span className="sticker__micro" aria-hidden="true">
            <span>{'Falladas · Repaso · '.repeat(16)}</span>
          </span>
          <span className="history-cta__text">
            <span className="history-cta__title">
              {failed === 1 ? 'Tenés 1 pregunta fallada' : `Tenés ${failed} preguntas falladas`}
            </span>
            <span className="history-cta__desc">
              {failed === 1 ? 'La respondiste mal' : 'Las respondiste mal'} la última vez que te
              salieron. Practicalas hasta acertarlas.
            </span>
          </span>
          <span className="history-cta__go">
            Practicar falladas
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3.5 10h12M11 5l5 5-5 5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </a>
      )}

      <dl className="history-bank">
        <div>
          <dt>Respondidas</dt>
          <dd>
            <span className="tabular">{answered}</span>
            <span className="history-bank__of tabular"> de {bank.length}</span>
          </dd>
        </div>
        <div>
          <dt>Falladas</dt>
          <dd className="tabular">{failed}</dd>
        </div>
        <div>
          <dt>Sin responder</dt>
          <dd className="tabular">{bank.length - answered}</dd>
        </div>
      </dl>

      {days.map((day) => (
        <section className="history-day" key={day.label} aria-label={day.label}>
          <h2 className="history-day__title">{day.label}</h2>
          <ol className="history-list">
            {day.items.map((a) => (
              <li key={a.id}>
                <HistoryRow attempt={a} manifest={manifest} />
              </li>
            ))}
          </ol>
        </section>
      ))}

      <div className="history-foot">
        <p className="history-foot__note">
          El historial se guarda solo en este navegador y conserva las últimas 100 prácticas.
        </p>
        {confirmClear ? (
          <span className="confirm" role="group" aria-label="Confirmar borrado">
            <span className="confirm__ask">
              ¿Borrar todo? También se olvida qué preguntas respondiste.
            </span>
            <button
              type="button"
              className="confirm__yes"
              onClick={() => {
                clearHistory();
                setConfirmClear(false);
              }}
            >
              Sí, borrar todo
            </button>
            <button type="button" className="link-plain" onClick={() => setConfirmClear(false)}>
              Cancelar
            </button>
          </span>
        ) : (
          <button type="button" className="link-plain" onClick={() => setConfirmClear(true)}>
            Borrar todo el historial
          </button>
        )}
      </div>
    </div>
  );
}

/** One past run: chapter mark, name, when and how, score. Opens its review. */
export function HistoryRow({
  attempt,
  manifest,
  dated = false,
}: {
  attempt: Attempt;
  manifest: StudyManifest;
  /** Show the day too (outside the history's day groups). */
  dated?: boolean;
}) {
  const { correct, answered, total } = attemptScore(attempt);
  const pct = answered ? Math.round((correct / answered) * 100) : 0;
  const chapter = manifest.chapters.find((c) => c.slug === attempt.set);
  const unfinished = !attempt.done && answered < total;
  const meta = [
    dated ? whenLabel(attempt.at) : timeLabel(attempt.at),
    unfinished
      ? `Sin terminar, ${answered} de ${total}`
      : `${total} ${total === 1 ? 'pregunta' : 'preguntas'}`,
    attempt.timerMode !== 'off'
      ? `${TIMER_LABELS[attempt.timerMode]} ${clock(attempt.elapsed)}`
      : '',
  ].filter(Boolean);

  return (
    <a
      className="history-row"
      href={withBase(`/practica/revision?id=${encodeURIComponent(attempt.id)}`)}
      data-ch={chapter?.num ?? ''}
    >
      {chapter ? (
        <span className="history-row__ch numeral" aria-hidden="true">
          {chapter.num}
        </span>
      ) : (
        <span className="history-row__ch history-row__ch--mix" aria-hidden="true">
          Mix
        </span>
      )}
      <span className="history-row__main">
        <span className="history-row__name">{attempt.name}</span>
        <span className="history-row__meta">{meta.join(' · ')}</span>
      </span>
      <span
        className="history-row__score tabular"
        data-tier={pct >= 80 ? 'good' : pct >= 60 ? 'ok' : 'low'}
      >
        {correct}/{answered}
        <span className="history-row__pct">{pct}%</span>
      </span>
      <svg className="history-row__chev" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M7.5 5l5 5-5 5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
