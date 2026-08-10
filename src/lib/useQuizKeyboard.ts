import { useEffect } from 'react';

interface Options {
  /** Only handle keys while the question view is showing a question. */
  active: boolean;
  picked: number | null;
  optionCount: number;
  onPick: (i: number) => void;
  onNext: () => void;
}

/**
 * Keyboard shortcuts for the quiz: keys 1–4 pick an option while unanswered,
 * Enter/Space advance once answered. Re-binds when its inputs change so the
 * handler always sees fresh state (no stale closure).
 */
export function useQuizKeyboard({ active, picked, optionCount, onPick, onNext }: Options) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!active) return;
      if (picked === null && /^[1-4]$/.test(e.key)) {
        const i = parseInt(e.key, 10) - 1;
        if (i < optionCount) onPick(i);
      } else if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, picked, optionCount, onPick, onNext]);
}
