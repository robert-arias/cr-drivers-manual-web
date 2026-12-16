// Tactile press/release clicks for every button on the site, using Josh W.
// Comeau's multi-sampled "hi75-soft" recording (button-sounds, MIT). The MP3 is
// self-hosted in /public/sounds so no request leaves the site.
//
// One delegated listener covers server-rendered buttons and React islands
// alike. It reads <html data-sound> on every press, so the menu switch takes
// effect at once.
import { load, press, release, setPath } from 'button-sounds';
import { withBase } from '@/site/url';

const SOUND = 'hi75-soft';
const VOLUME = 0.4;
const PRESSABLE =
  'button, [role="button"], [role="switch"], a.btn, a.track-cta, a.chapter-row, .site-menu__link, .crumbs__link';

const enabled = () => document.documentElement.getAttribute('data-sound') !== 'off';

/** Slight random pitch so repeated taps don't sound identical. */
const rate = () => 0.95 + Math.random() * 0.1;

function pressable(target: EventTarget | null): Element | null {
  const el = target instanceof Element ? target.closest(PRESSABLE) : null;
  if (!el) return null;
  if (el.matches(':disabled, [aria-disabled="true"]')) return null;
  return el;
}

export function initButtonSounds(): void {
  setPath(withBase('/sounds/'));
  let loaded = false;
  const warm = () => {
    if (loaded || !enabled()) return;
    loaded = true;
    load(SOUND);
  };

  // Fetch the sample once the page is idle, so the first tap already clicks.
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 3000 });
  else setTimeout(warm, 1500);

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || !enabled() || !pressable(e.target)) return;
      warm();
      press(SOUND, { volume: VOLUME, playbackRate: rate() });
      window.addEventListener(
        'pointerup',
        () => release(SOUND, { volume: VOLUME, playbackRate: rate() }),
        { once: true },
      );
    },
    { passive: true },
  );

  // Keyboard presses click too: Enter or Space on a focused button.
  let held: Element | null = null;
  document.addEventListener('keydown', (e) => {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ') || !enabled()) return;
    const el = pressable(e.target);
    if (!el) return;
    warm();
    held = el;
    press(SOUND, { volume: VOLUME, playbackRate: rate() });
  });
  document.addEventListener('keyup', (e) => {
    if (!held || (e.key !== 'Enter' && e.key !== ' ')) return;
    held = null;
    release(SOUND, { volume: VOLUME, playbackRate: rate() });
  });
}
