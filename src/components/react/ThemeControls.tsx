import { useEffect, useState } from 'react';
import { loadPrefs, savePrefs, applyPrefs, type Prefs } from '@/lib/prefs';
import { blip } from '@/lib/sound';

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * The three header toggles. The inline head script already applied theme/motion
 * before paint; this island keeps prefs in sync on click and mirrors the sound
 * state via a `data-sound` attribute (CSS drives every animation).
 */
export default function ThemeControls() {
  const [prefs, setPrefs] = useState<Prefs>({
    theme: 'light',
    motion: true,
    sound: false,
  });

  useEffect(() => {
    const p = loadPrefs();
    applyPrefs(p);
    setPrefs(p);
  }, []);

  const update = (patch: Partial<Prefs>) => setPrefs(savePrefs(patch));

  const toggleTheme = () => {
    blip(prefs.theme === 'dark' ? 620 : 470, 0.07, prefs.sound);
    update({ theme: prefs.theme === 'dark' ? 'light' : 'dark' });
  };
  const toggleMotion = () => {
    blip(prefs.motion ? 470 : 620, 0.06, prefs.sound);
    update({ motion: !prefs.motion });
  };
  const toggleSound = () => {
    const on = !prefs.sound;
    update({ sound: on });
    if (on) setTimeout(() => blip(660, 0.07, true), 20);
  };

  return (
    <div className="controls" data-sound={prefs.sound ? 'on' : 'off'}>
      <button
        className="tc-btn tc-btn--theme"
        type="button"
        onClick={toggleTheme}
        title={prefs.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        aria-label={prefs.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      >
        <span className="tc-theme" aria-hidden="true">
          <span className="tc-disc">
            <span className="tc-disc-fill" />
            <span className="tc-disc-bite" />
          </span>
          {RAYS.map((deg) => (
            <span key={deg} className="tc-ray" style={{ ['--deg' as string]: `${deg}deg` }} />
          ))}
        </span>
      </button>

      <button
        className="tc-btn tc-btn--motion"
        type="button"
        onClick={toggleMotion}
        title={prefs.motion ? 'Desactivar animaciones' : 'Activar animaciones'}
        aria-label={prefs.motion ? 'Desactivar animaciones' : 'Activar animaciones'}
      >
        <span className="tc-motion" aria-hidden="true">
          <span className="tc-dot" />
          <span className="tc-streak" style={streak('2px', '9px', 0.55, '80ms')} />
          <span className="tc-streak" style={streak('9px', '11px', 1, '0ms')} />
          <span className="tc-streak" style={streak('16px', '7px', 0.55, '120ms')} />
          <span className="tc-baseline" />
        </span>
      </button>

      <button
        className="tc-btn tc-btn--sound"
        type="button"
        onClick={toggleSound}
        title={prefs.sound ? 'Silenciar' : 'Activar sonido'}
        aria-label={prefs.sound ? 'Silenciar' : 'Activar sonido'}
      >
        <svg
          viewBox="0 0 20 20"
          width="20"
          height="20"
          fill="none"
          className="tc-sound"
          aria-hidden="true"
        >
          <defs>
            <mask id="muteCut">
              <rect x="-2" y="-2" width="24" height="24" fill="#fff" />
              <line
                className="tc-sound-slash"
                x1="4.6"
                y1="15.4"
                x2="15.4"
                y2="4.6"
                stroke="#000"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </mask>
          </defs>
          <g mask="url(#muteCut)">
            <path d="M1.2 7.4 H4.9 L10.6 2.6 V17.4 L4.9 12.6 H1.2 Z" fill="currentColor" />
            <path
              className="tc-wave tc-wave--1"
              d="M13.1 7.2 A3.8 3.8 0 0 1 13.1 12.8"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              className="tc-wave tc-wave--2"
              d="M15.6 4.4 A7.2 7.2 0 0 1 15.6 15.6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </g>
          <line
            className="tc-sound-slash"
            x1="4.6"
            y1="15.4"
            x2="15.4"
            y2="4.6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}

function streak(y: string, w: string, o: number, d: string): React.CSSProperties {
  return {
    ['--y' as string]: y,
    ['--w' as string]: w,
    ['--o' as string]: o,
    ['--d' as string]: d,
  };
}
