import { useEffect, useRef, useState } from 'react';
import type { StudyManifest } from '@/study/manifest';
import type { Question } from '@/study/types';
import {
  DIFFICULTY_LABELS,
  QUIZ_CONFIG_KEY,
  clock,
  directSet,
  parseCount,
  shuffleOptions,
  sourceInfo,
  trackBlock,
  type QuizConfig,
} from '@/quiz/quiz';
import { setScore } from '@/progress/progress';
import { newAttemptId, recordAttempt, type Attempt, type AttemptAnswer } from '@/history/history';
import { motionEnabled, soundEnabled } from '@/prefs/prefs';
import { blip } from '@/quiz/feedback-sound';
import { useQuizKeyboard } from '@/quiz/useQuizKeyboard';
import ConfettiBurst, { useConfetti } from './ConfettiBurst';
import NewTabIcon from './NewTabIcon';
import QuizResults from './QuizResults';
import { withBase } from '@/site/url';

/** One pass through a config: its own id, start time, and option order. */
interface Run {
  id: string;
  at: number;
  questions: Question[];
}

const newRun = (config: QuizConfig): Run => ({
  id: newAttemptId(),
  at: Date.now(),
  questions: shuffleOptions(config.questions),
});

export default function QuizApp({ manifest }: { manifest: StudyManifest }) {
  const [config, setConfig] = useState<QuizConfig | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [view, setView] = useState<'quiz' | 'results'>('quiz');
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [qLeft, setQLeft] = useState(30);
  const confetti = useConfetti();
  const pickedRef = useRef<number | null>(picked);
  pickedRef.current = picked;
  // The timer's interval outlives renders; these keep its callbacks current.
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;

  // --- Session bootstrap ----------------------------------------------------
  useEffect(() => {
    const begin = (c: QuizConfig) => {
      setConfig(c);
      setRun(newRun(c));
    };
    const params = new URLSearchParams(location.search);

    const set = params.get('set');
    if (set) {
      const direct = directSet(set, parseCount(params.get('n')), manifest);
      if (direct) {
        begin(direct);
        return;
      }
    }

    try {
      const raw = sessionStorage.getItem(QUIZ_CONFIG_KEY);
      if (raw) {
        begin(JSON.parse(raw) as QuizConfig);
        return;
      }
    } catch {
      /* ignore */
    }
    location.replace(withBase('/practica'));
  }, [manifest]);

  const questions = run?.questions ?? [];
  const q: Question | undefined = questions[qIndex];

  /** The run as the history stores it. */
  const attemptOf = (list: AttemptAnswer[], done: boolean): Attempt | null =>
    config && run
      ? {
          id: run.id,
          at: run.at,
          set: config.set,
          name: config.name,
          timerMode: config.timerMode,
          questions: run.questions.map((x) => x.id),
          answers: list,
          elapsed: elapsedRef.current,
          done,
        }
      : null;

  const answer = (a: AttemptAnswer) => {
    const list = [...answersRef.current, a];
    answersRef.current = list;
    setAnswers(list);
    const attempt = attemptOf(list, false);
    if (attempt) recordAttempt(attempt);
  };

  // --- Timer ----------------------------------------------------------------
  useEffect(() => {
    if (!config || config.timerMode === 'off' || view !== 'quiz') return;
    const id = setInterval(() => {
      setElapsed((e) => e + 1);
      if (config.timerMode === 'race') {
        if (pickedRef.current !== null) return;
        setQLeft((t) => {
          if (t <= 1) {
            timeout();
            return 0;
          }
          return t - 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, view, qIndex]);

  // --- Keyboard -------------------------------------------------------------
  useQuizKeyboard({
    active: view === 'quiz' && !!q,
    picked,
    optionCount: q?.options.length ?? 0,
    onPick: pick,
    onNext: next,
  });

  // --- Actions --------------------------------------------------------------
  function pick(i: number) {
    if (picked !== null || !q) return;
    const right = q.options[i].id === q.answer;
    if (right && motionEnabled()) confetti.spawn();
    if (right) blip(660, 0.08, soundEnabled());
    else blip(320, 0.12, soundEnabled());
    setPicked(i);
    answer({ id: q.id, pick: q.options[i].id, ok: right, order: q.options.map((o) => o.id) });
  }

  function timeout() {
    if (pickedRef.current !== null || !q) return;
    blip(320, 0.14, soundEnabled());
    setPicked(-1);
    answer({ id: q.id, pick: null, ok: false, order: q.options.map((o) => o.id) });
  }

  function next() {
    if (!config) return;
    if (qIndex + 1 >= questions.length) {
      const correct = answers.filter((a) => a.ok).length;
      setScore(config.set, { correct, total: answers.length });
      const attempt = attemptOf(answers, true);
      if (attempt) recordAttempt(attempt);
      setView('results');
    } else {
      setQIndex((i) => i + 1);
      setPicked(null);
      setQLeft(30);
    }
    window.scrollTo({ top: 0 });
  }

  /** Same questions, same order, options shuffled again: a new run. */
  function retry() {
    if (!config) return;
    setRun(newRun(config));
    setView('quiz');
    setQIndex(0);
    setPicked(null);
    setAnswers([]);
    answersRef.current = [];
    setElapsed(0);
    elapsedRef.current = 0;
    setQLeft(30);
    window.scrollTo({ top: 0 });
  }

  if (!config || !q) {
    return <div className="quiz-loading" aria-hidden="true" />;
  }

  if (view === 'results') {
    const attempt = attemptOf(answers, true);
    return attempt ? (
      <QuizResults attempt={attempt} manifest={manifest} from="quiz" onRetry={retry} />
    ) : null;
  }

  // --- Question view --------------------------------------------------------
  const answered = picked !== null;
  const ok = picked !== null && picked >= 0 && q.options[picked]?.id === q.answer;
  const qd = q.d ?? 2;
  const party = ok && motionEnabled();
  const source = sourceInfo(q.src, manifest);
  const chapter = manifest.chapters.find((c) => c.slug === q.chapter);
  const chNum = chapter?.num ?? '';
  // Long quizzes show the track one block at a time; the counter keeps the total.
  const block = trackBlock(questions.length, qIndex);

  return (
    <main className="quiz" id="main" data-ch={chNum}>
      <div className="quiz__top">
        <span className="quiz__set">{config.name}</span>
        <span className="quiz__meta">
          {config.timerMode !== 'off' && (
            <span
              className="quiz__timer tabular"
              data-urgent={config.timerMode === 'race' && qLeft <= 5}
            >
              {config.timerMode === 'race' ? clock(qLeft) : clock(elapsed)}
            </span>
          )}
          <span className="quiz__counter tabular">
            {qIndex + 1} / {questions.length}
          </span>
        </span>
      </div>

      <ol
        className="quiz__dots"
        style={{ ['--cols' as string]: block.size }}
        aria-label={
          block.count < questions.length
            ? `Progreso: preguntas ${block.from + 1} a ${block.from + block.count} de ${questions.length}`
            : 'Progreso de la práctica'
        }
      >
        {questions.slice(block.from, block.from + block.count).map((_, k) => {
          const i = block.from + k;
          const a = answers[i];
          const state = a ? (a.ok ? 'ok' : 'bad') : i === qIndex ? 'here' : 'todo';
          const label = a
            ? `Pregunta ${i + 1}: ${a.ok ? 'correcta' : 'fallada'}`
            : `Pregunta ${i + 1}${i === qIndex ? ' (actual)' : ''}`;
          return (
            <li key={i} className="quiz__dot" data-state={state}>
              <span className="sr-only">{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="sticker quiz__card">
        <span className="sticker__micro" aria-hidden="true">
          <span>
            {`${chapter ? `Capítulo ${chapter.num} · ${chapter.title} · ` : ''}${config.name} · `.repeat(
              6,
            )}
          </span>
        </span>
        <div className="quiz__card-top">
          {chapter && (
            <span className="quiz__chapter">
              <span className="numeral quiz__chapter-num" aria-hidden="true">
                {chapter.num}
              </span>
              <span className="quiz__chapter-title">
                <span className="sr-only">Capítulo {chapter.num}: </span>
                {chapter.title}
              </span>
            </span>
          )}
          <span className="quiz__diff">
            <span className="bars" aria-hidden="true">
              {[1, 2, 3].map((k) => (
                <span
                  key={k}
                  className="bars__bar"
                  data-lit={k <= qd}
                  style={{ height: `${4 + k * 3}px` }}
                />
              ))}
            </span>
            {DIFFICULTY_LABELS[qd]}
          </span>
        </div>
        <h1 className="quiz__q">{q.q}</h1>
      </div>

      <div className="quiz__options">
        {q.options.map((opt, i) => {
          const isAnswer = opt.id === q.answer;
          const isPicked = i === picked;
          const celebrate = answered && isAnswer && ok && motionEnabled();
          let cls = 'option';
          if (answered) {
            if (isAnswer) cls += ' option--correct';
            else if (isPicked) cls += ' option--wrong';
            else cls += ' option--dim';
          }
          if (celebrate) cls += ' option--celebrate';
          return (
            <button
              key={i}
              type="button"
              className={cls}
              disabled={answered}
              onClick={() => pick(i)}
            >
              <span className="option__key" aria-hidden="true">
                {i + 1}
              </span>
              <span className="option__text">{opt.text}</span>
              <span className="option__mark">
                {answered && isAnswer ? 'Correcta' : answered && isPicked ? 'Tu respuesta' : ''}
              </span>
              {celebrate && <ConfettiBurst seeds={confetti.seeds.current} phase={confetti.phase} />}
            </button>
          );
        })}
      </div>

      {answered ? (
        <>
          <div className="verdict" data-ok={ok} role="status">
            <p className={`verdict__tag${party ? ' verdict__tag--party' : ''}`}>
              <span className="verdict__icon" aria-hidden="true" />
              {ok ? 'Correcto' : 'Incorrecto'}
            </p>
            <p className="verdict__why">{q.why}</p>
            <div className="verdict__source">
              {source.href ? (
                // A new tab, so a stray tap never takes you out of the quiz.
                <a
                  className="verdict__source-link"
                  href={source.href}
                  target="_blank"
                  rel="noopener"
                >
                  Leer en el manual: {source.label}
                  <NewTabIcon />
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              ) : (
                <p className="verdict__source-link">Fuente: {source.label}</p>
              )}
              <p className="verdict__law">{manifest.law}</p>
            </div>
          </div>
          <div className="quiz__advance">
            <button type="button" className="btn btn--primary" onClick={next}>
              {qIndex + 1 >= questions.length ? 'Ver resultados' : 'Siguiente pregunta'}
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
            <span className="quiz__advance-hint">o presioná Enter</span>
          </div>
        </>
      ) : (
        <p className="quiz__hint">Tocá una opción o usá las teclas 1–4</p>
      )}
    </main>
  );
}
