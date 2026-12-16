import { useEffect, useState } from 'react';
import { seenCount, isSectionSeen, type Progress } from '@/progress/progress';
import { useProgress } from '@/progress/useProgress';
import { loadPrefs, savePrefs, applyPrefs, type Prefs } from '@/prefs/prefs';
import type { ChapterNav } from '@/study/chapters';
import { withBase } from '@/site/url';

type Section = 'home' | 'capitulos' | 'practica' | 'acerca';

interface Props {
  chapters: ChapterNav[];
  /** Announced chapter numbers, drawn as dashed punches. */
  upcoming: string[];
  section: Section;
}

/**
 * The header menu as a small study hub: where to keep reading, how far the
 * chapters go, the last practice score, and the three settings. Everything is
 * a plain link, so it still navigates before hydration or without JS.
 */
export default function MenuHub({ chapters, upcoming, section }: Props) {
  const p = useProgress();
  const next = nextRead(chapters, p);
  const anyRead = chapters.some((c) => seenCount(p, c.slug, c.sectionCount) > 0);
  const readN = chapters.filter(
    (c) => seenCount(p, c.slug, c.sectionCount) >= c.sectionCount,
  ).length;
  const last = lastScore(p, chapters);

  return (
    <div className="hub">
      {next ? (
        <a className="hub-next sticker" data-ch={next.ch.num} href={next.href}>
          <span className="hub-next__num numeral" aria-hidden="true">
            {next.ch.num}
          </span>
          <span className="hub-next__body">
            <span className="hub-next__title">{next.ch.title}</span>
            <span className="hub-next__meta">
              {anyRead ? 'Seguir' : 'Empezar'} · sección {next.section + 1} de{' '}
              {next.ch.sectionCount}
            </span>
          </span>
          <Arrow />
        </a>
      ) : (
        <a className="hub-next sticker" href={withBase('/practica')}>
          <span className="hub-next__body">
            <span className="hub-next__title">Todo leído</span>
            <span className="hub-next__meta">Repasá con una práctica</span>
          </span>
          <Arrow />
        </a>
      )}

      <div className="hub-tiles">
        <a
          className="hub-tile"
          href={withBase('/capitulos')}
          aria-current={section === 'capitulos' ? 'page' : undefined}
        >
          <span className="hub-tile__title">Capítulos</span>
          <span className="hub-punches" aria-hidden="true">
            {chapters.map((c) => {
              const n = seenCount(p, c.slug, c.sectionCount);
              const state = n >= c.sectionCount ? 'read' : n > 0 ? 'started' : 'open';
              return <span key={c.num} className="hub-punch" data-ch={c.num} data-state={state} />;
            })}
            {upcoming.map((num) => (
              <span key={num} className="hub-punch" data-state="soon" />
            ))}
          </span>
          <span className="hub-tile__meta">
            {readN} de {chapters.length} leídos
          </span>
        </a>

        <a
          className="hub-tile"
          href={withBase('/practica')}
          aria-current={section === 'practica' ? 'page' : undefined}
        >
          <span className="hub-tile__title">Práctica</span>
          {last ? (
            <>
              <span className="hub-tile__score tabular">
                {last.score.correct}/{last.score.total}
              </span>
              <span className="hub-tile__meta">{last.name}</span>
            </>
          ) : (
            <>
              <span className="hub-tile__score hub-tile__score--none" aria-hidden="true">
                —
              </span>
              <span className="hub-tile__meta">Sin intentos todavía</span>
            </>
          )}
        </a>
      </div>

      <a className="hub-link" href={withBase('/practica/historial')}>
        Historial de práctica
        <Arrow />
      </a>

      <a
        className="hub-link"
        href={withBase('/acerca')}
        aria-current={section === 'acerca' ? 'page' : undefined}
      >
        Acerca de
        <Arrow />
      </a>

      <Settings />
    </div>
  );
}

/** First chapter not fully read, at its first unread section. */
function nextRead(chapters: ChapterNav[], p: Progress) {
  const ch = chapters.find((c) => seenCount(p, c.slug, c.sectionCount) < c.sectionCount);
  if (!ch) return null;
  let section = 0;
  while (section < ch.sectionCount - 1 && isSectionSeen(p, ch.slug, section)) section++;
  return { ch, section, href: withBase(`/capitulos/${ch.slug}?s=${section}`) };
}

/** The most recently saved practice score (scores keep insertion order). */
function lastScore(p: Progress, chapters: ChapterNav[]) {
  const key = Object.keys(p.scores).at(-1);
  if (!key) return null;
  const ch = chapters.find((c) => c.slug === key);
  const name =
    key === 'all'
      ? 'Examen completo'
      : key === 'simulacro'
        ? 'Simulacro de examen'
        : key === 'custom'
          ? 'Práctica personalizada'
          : ch
            ? `Capítulo ${ch.num}`
            : 'Práctica';
  return { score: p.scores[key], name };
}

/** Three compact switches. The head script already applied the prefs before
 *  paint; this keeps localStorage and <html> attributes in sync. */
function Settings() {
  const [prefs, setPrefs] = useState<Prefs>({ theme: 'light', motion: true, sound: true });

  useEffect(() => {
    const loaded = loadPrefs();
    applyPrefs(loaded);
    setPrefs(loaded);
  }, []);

  const update = (patch: Partial<Prefs>) => setPrefs(savePrefs(patch));

  return (
    <ul className="hub-prefs" aria-label="Ajustes">
      <Pref
        label="Oscuro"
        name="Modo oscuro"
        on={prefs.theme === 'dark'}
        onToggle={() => update({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
      />
      <Pref
        label="Animación"
        name="Animaciones"
        on={prefs.motion}
        onToggle={() => update({ motion: !prefs.motion })}
      />
      <Pref
        label="Sonido"
        name="Sonido de botones"
        on={prefs.sound}
        onToggle={() => update({ sound: !prefs.sound })}
      />
    </ul>
  );
}

function Pref(props: { label: string; name: string; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={props.on}
        aria-label={props.name}
        className="hub-pref"
        onClick={props.onToggle}
      >
        <span className="switch__track" aria-hidden="true">
          <span className="switch__knob" />
        </span>
        <span className="hub-pref__label" aria-hidden="true">
          {props.label}
        </span>
      </button>
    </li>
  );
}

function Arrow() {
  return (
    <svg className="hub-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3.5 10h12M11 5l5 5-5 5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
