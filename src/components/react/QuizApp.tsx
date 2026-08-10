import { useEffect, useRef, useState } from 'react';
import type { StudyManifest } from '@/lib/study';
import type { Question } from '@/lib/types';
import {
  DIFFICULTY_LABELS,
  QUIZ_CONFIG_KEY,
  QUIZ_RESUME_KEY,
  clock,
  correctText,
  questionsForSet,
  setName,
  sourceInfo,
  type Answer,
  type QuizConfig,
  type QuizResume,
} from '@/lib/quiz';
import { setScore } from '@/lib/progress';
import { motionEnabled, soundEnabled } from '@/lib/prefs';
import { blip } from '@/lib/sound';
import { useQuizKeyboard } from '@/lib/useQuizKeyboard';
import ConfettiBurst, { useConfetti } from './ConfettiBurst';
import QuizResults from './QuizResults';

export default function QuizApp({ manifest }: { manifest: StudyManifest }) {
  const [config, setConfig] = useState<QuizConfig | null>(null);
  const [view, setView] = useState<'quiz' | 'results'>('quiz');
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [qLeft, setQLeft] = useState(30);
  const confetti = useConfetti();
  const pickedRef = useRef<number | null>(picked);
  pickedRef.current = picked;

  // --- Session bootstrap ----------------------------------------------------
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    if (params.get('resume')) {
      try {
        const raw = sessionStorage.getItem(QUIZ_RESUME_KEY);
        if (raw) {
          const r: QuizResume = JSON.parse(raw);
          sessionStorage.removeItem(QUIZ_RESUME_KEY);
          setConfig(r.config);
          setQIndex(r.qIndex);
          setPicked(r.picked);
          setAnswers(r.answers);
          setElapsed(r.elapsed);
          return;
        }
      } catch {
        /* fall through */
      }
    }

    const set = params.get('set');
    if (set) {
      const questions = questionsForSet(set, manifest);
      if (questions.length) {
        setConfig({ set, name: setName(set, manifest), questions, timerMode: 'off' });
        return;
      }
    }

    try {
      const raw = sessionStorage.getItem(QUIZ_CONFIG_KEY);
      if (raw) {
        setConfig(JSON.parse(raw) as QuizConfig);
        return;
      }
    } catch {
      /* ignore */
    }
    location.replace('/practica');
  }, [manifest]);

  const questions = config?.questions ?? [];
  const q: Question | undefined = questions[qIndex];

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
    setAnswers((a) => [...a, { q: q.q, ok: right, correct: correctText(q), src: q.src }]);
  }

  function timeout() {
    if (pickedRef.current !== null || !q) return;
    blip(320, 0.14, soundEnabled());
    setPicked(-1);
    setAnswers((a) => [
      ...a,
      { q: q.q, ok: false, correct: correctText(q), src: q.src, timedOut: true },
    ]);
  }

  function next() {
    if (!config) return;
    if (qIndex + 1 >= questions.length) {
      const correct = answers.filter((a) => a.ok).length;
      setScore(config.set, { correct, total: answers.length });
      setView('results');
    } else {
      setQIndex((i) => i + 1);
      setPicked(null);
      setQLeft(30);
    }
    window.scrollTo({ top: 0 });
  }

  function openSource() {
    if (!q || !config) return;
    const info = sourceInfo(q.src, manifest);
    if (!info.href) return;
    const resume: QuizResume = { config, qIndex, picked, answers, elapsed };
    sessionStorage.setItem(QUIZ_RESUME_KEY, JSON.stringify(resume));
    location.href = info.href;
  }

  function retry() {
    setView('quiz');
    setQIndex(0);
    setPicked(null);
    setAnswers([]);
    setElapsed(0);
    setQLeft(30);
    window.scrollTo({ top: 0 });
  }

  if (!config || !q) {
    return <div className="quiz-loading" aria-hidden="true" />;
  }

  if (view === 'results') {
    return (
      <QuizResults
        config={config}
        answers={answers}
        elapsed={elapsed}
        manifest={manifest}
        onRetry={retry}
      />
    );
  }

  // --- Question view --------------------------------------------------------
  const answered = picked !== null;
  const ok = picked !== null && picked >= 0 && q.options[picked]?.id === q.answer;
  const qd = q.d ?? 2;
  const diffColor = qd === 3 ? 'var(--red)' : qd === 2 ? 'var(--ink)' : 'var(--green)';
  const party = ok && motionEnabled();
  const source = sourceInfo(q.src, manifest);

  return (
    <main className="quiz">
      <div className="quiz__top">
        <a className="link-mono" href="/capitulos">
          <span>←</span>
          <span>Salir</span>
        </a>
        <span className="quiz__set">{config.name}</span>
        <span className="quiz__meta">
          {config.timerMode !== 'off' && (
            <span
              className="quiz__timer"
              style={{
                color: config.timerMode === 'race' && qLeft <= 5 ? 'var(--red)' : 'var(--mute)',
              }}
            >
              {config.timerMode === 'race' ? clock(qLeft) : clock(elapsed)}
            </span>
          )}
          <span className="quiz__counter">
            {qIndex + 1} / {questions.length}
          </span>
        </span>
      </div>

      <div className="quiz__dots">
        {questions.map((_, i) => {
          const a = answers[i];
          const color = a
            ? a.ok
              ? 'var(--green)'
              : 'var(--red)'
            : i === qIndex
              ? 'var(--ink)'
              : 'var(--rule)';
          return <span key={i} className="quiz__dot" style={{ background: color }} />;
        })}
      </div>

      <div className="quiz__diff">
        <span className="bars">
          {[1, 2, 3].map((k) => (
            <span
              key={k}
              className="bars__bar"
              style={{
                height: `${3 + k * 3}px`,
                background: k <= qd ? diffColor : 'var(--rule-2)',
              }}
            />
          ))}
        </span>
        <span className="quiz__diff-label" style={{ color: diffColor }}>
          {DIFFICULTY_LABELS[qd]}
        </span>
      </div>

      <h1 className="quiz__q">{q.q}</h1>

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
              <span className="option__key">{i + 1}</span>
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
          <div className="verdict" style={{ borderLeftColor: ok ? 'var(--green)' : 'var(--red)' }}>
            <p
              className={`verdict__tag${party ? ' verdict__tag--party' : ''}`}
              style={{ color: ok ? 'var(--green)' : 'var(--red)' }}
            >
              {ok ? 'Correcto' : 'Incorrecto'}
            </p>
            <p className="verdict__why">{q.why}</p>
            <div className="verdict__source">
              <p className="verdict__source-label">Fuente</p>
              <button type="button" className="verdict__source-link" onClick={openSource}>
                {source.label} →
              </button>
              <p className="verdict__law">{manifest.law}</p>
            </div>
          </div>
          <div className="quiz__advance">
            <button type="button" className="btn btn--primary" onClick={next}>
              {qIndex + 1 >= questions.length ? 'Ver resultados' : 'Siguiente pregunta'}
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
