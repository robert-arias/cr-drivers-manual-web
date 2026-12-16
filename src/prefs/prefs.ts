import { STORAGE } from '@/site/storage';

export type Theme = 'light' | 'dark';

export interface Prefs {
  theme: Theme;
  motion: boolean;
  sound: boolean;
}

const DEFAULTS: Prefs = { theme: 'light', motion: true, sound: true };

/**
 * The inline head script (BaseLayout) has already resolved and applied the
 * theme/motion before first paint. These helpers keep localStorage and the
 * <html> attributes in sync when the user toggles a control at runtime.
 */
export function loadPrefs(): Prefs {
  const reduced =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const systemDark =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;

  let prefs: Prefs = { ...DEFAULTS, motion: !reduced };
  try {
    const raw = localStorage.getItem(STORAGE.prefs);
    if (raw) prefs = { ...prefs, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  if (!prefs.theme) prefs.theme = systemDark ? 'dark' : 'light';
  return prefs;
}

export function savePrefs(patch: Partial<Prefs>): Prefs {
  const next = { ...loadPrefs(), ...patch };
  try {
    localStorage.setItem(STORAGE.prefs, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  applyPrefs(next);
  return next;
}

export function applyPrefs(prefs: Prefs): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  root.setAttribute('data-motion', prefs.motion ? 'on' : 'off');
  root.setAttribute('data-sound', prefs.sound ? 'on' : 'off');
}

/** Is animation currently enabled? (Reads the live pref each call.) */
export function motionEnabled(): boolean {
  return loadPrefs().motion;
}

/** Is feedback sound currently enabled? (Reads the live pref each call.) */
export function soundEnabled(): boolean {
  return loadPrefs().sound;
}
