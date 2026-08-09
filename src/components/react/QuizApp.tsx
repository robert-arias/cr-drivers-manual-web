import { useEffect, useRef, useState } from 'react';
import type { StudyManifest } from '@/lib/study';
import type { Question } from '@/lib/types';
import {
  DIFFICULTY_LABELS,
  QUIZ_CONFIG_KEY,
  QUIZ_RESUME_KEY,
  clock,
  questionsForSet,
  setName,
  sourceInfo,
  type Answer,
  type QuizConfig,
  type QuizResume,
} from '@/lib/quiz';
import { setScore } from '@/lib/progress';
import { loadPrefs } from '@/lib/prefs';
import { blip } from '@/lib/sound';

interface Seed {
  left: string;
  dx: number;
  dy: number;
  rot: number;
  size: string;
  round: boolean;
  hue: number;
  dur: string;
  delay: string;
}

const HUES = ['var(--green)', 'var(--sweep-t2)', 'var(--sweep-t3)'];

export default function QuizApp({ manifest }: { manifest: StudyManifest }) {
  const [config, setConfig] = useState<QuizConfig | null>(null);
  const [view, setView] = useState<'quiz' | 'results'>('quiz');
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [qLeft, setQLeft] = useState(30);
  const [burst, setBurst] = useState<'seed' | 'fly' | null>(null);
  const seeds = useRef<Seed[]>([]);
  const pickedRef = useRef<number | null>(picked);
  pickedRef.current = picked;

  const motion = () => loadPrefs().motion;
  const sound = () => loadPrefs().sound;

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
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view !== 'quiz' || !q) return;
      if (picked === null && /^[1-4]$/.test(e.key)) {
        const i = parseInt(e.key, 10) - 1;
        if (i < q.options.length) pick(i);
      } else if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, picked, q]);

  // --- Actions --------------------------------------------------------------
  function pick(i: number) {
    if (picked !== null || !q) return;
    const right = i === q.answer;
    if (right && motion()) spawnBurst();
    if (right) blip(660, 0.08, sound());
    else blip(320, 0.12, sound());
    setPicked(i);
    setAnswers((a) => [
      ...a,
      { q: q.q, ok: right, correct: q.options[q.answer], src: q.src },
    ]);
  }

  function timeout() {
    if (pickedRef.current !== null || !q) return;
    blip(320, 0.14, sound());
    setPicked(-1);
    setAnswers((a) => [
      ...a,
      { q: q.q, ok: false, correct: q.options[q.answer], src: q.src, timedOut: true },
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

  function spawnBurst() {
    const list: Seed[] = [];
    for (let n = 0; n < 22; n++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
      list.push({
        left: `${(8 + Math.random() * 84).toFixed(1)}%`,
        dx: Math.round(Math.cos(a) * (30 + Math.random() * 90)),
        dy: Math.round(Math.sin(a) * (34 + Math.random() * 74) - Math.random() * 18),
        rot: Math.round(Math.random() * 320 - 160),
        size: `${(3 + Math.random() * 5).toFixed(1)}px`,
        round: Math.random() > 0.45,
        hue: n % 3,
        dur: `${Math.round(620 + Math.random() * 480)}ms`,
        delay: `${Math.round(Math.random() * 150)}ms`,
      });
    }
    seeds.current = list;
    setBurst('seed');
    setTimeout(() => setBurst('fly'), 30);
    setTimeout(() => setBurst(null), 1500);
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

  return view === 'quiz'
    ? renderQuiz()
    : renderResults();

  // --- Renderers ------------------------------------------------------------
  function renderQuiz() {
    const answered = picked !== null;
    const ok = picked === q!.answer;
    const qd = q!.d ?? 2;
    const diffColor = qd === 3 ? 'var(--red)' : qd === 2 ? 'var(--ink)' : 'var(--green)';
    const party = ok && motion();
    const source = sourceInfo(q!.src, manifest);

    return (
      <main className="quiz">
        <div className="quiz__top">
          <a className="link-mono" href="/capitulos"><span>←</span><span>Salir</span></a>
          <span className="quiz__set">{config!.name}</span>
          <span className="quiz__meta">
            {config!.timerMode !== 'off' && (
              <span
                className="quiz__timer"
                style={{
                  color:
                    config!.timerMode === 'race' && qLeft <= 5 ? 'var(--red)' : 'var(--mute)',
                }}
              >
                {config!.timerMode === 'race' ? clock(qLeft) : clock(elapsed)}
              </span>
            )}
            <span className="quiz__counter">{qIndex + 1} / {questions.length}</span>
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

        <h1 className="quiz__q">{q!.q}</h1>

        <div className="quiz__options">
          {q!.options.map((text, i) => {
            const isAnswer = i === q!.answer;
            const isPicked = i === picked;
            const celebrate = answered && isAnswer && ok && motion();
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
                <span className="option__text">{text}</span>
                <span className="option__mark">
                  {answered && isAnswer ? 'Correcta' : answered && isPicked ? 'Tu respuesta' : ''}
                </span>
                {celebrate && burst && (
                  <span className="option__burst" aria-hidden="true">
                    {seeds.current.map((s, k) => (
                      <span
                        key={k}
                        className="particle"
                        style={{
                          left: s.left,
                          width: s.size,
                          height: s.size,
                          borderRadius: s.round ? '50%' : '1px',
                          background: HUES[s.hue],
                          opacity: burst === 'fly' ? 0 : 1,
                          transform:
                            burst === 'fly'
                              ? `translate(${s.dx}px, ${s.dy}px) rotate(${s.rot}deg) scale(0.4)`
                              : 'translate(0,0) rotate(0deg) scale(1)',
                          transition: `transform ${s.dur} cubic-bezier(.16,.84,.36,1) ${s.delay}, opacity ${s.dur} ease-out ${s.delay}`,
                        }}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {answered ? (
          <>
            <div
              className="verdict"
              style={{ borderLeftColor: ok ? 'var(--green)' : 'var(--red)' }}
            >
              <p className={`verdict__tag${party ? ' verdict__tag--party' : ''}`} style={{ color: ok ? 'var(--green)' : 'var(--red)' }}>
                {ok ? 'Correcto' : 'Incorrecto'}
              </p>
              <p className="verdict__why">{q!.why}</p>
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

  function renderResults() {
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
        <p className="kicker">{config!.name}</p>
        <h1 className="results__headline">{correct} de {answers.length} correctas</h1>
        <p className="results__note">{note}</p>

        {config!.timerMode !== 'off' && (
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
                    <a className="results__source" href={source.href}>{source.label} →</a>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        <div className="results__actions">
          <button type="button" className="btn btn--primary" onClick={retry}>Repetir</button>
          <a className="btn btn--ghost" href="/practica">Otra práctica</a>
          <a className="results__index" href="/capitulos">Volver al índice</a>
        </div>
      </main>
    );
  }
}
