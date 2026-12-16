import { useEffect, useState } from 'react';
import { loadProgress, onProgress, type Progress } from './progress';

/**
 * Live read/score progress for an island. Seeds with an empty snapshot so the
 * first client render matches the server-rendered HTML (no hydration mismatch),
 * then loads the real localStorage value after mount and re-renders on every
 * `cr:progress` change — from this tab or, via the `storage` event, another.
 *
 * Replaces the `compute(loadProgress()); return onProgress(compute)` effect that
 * each progress island used to carry; consumers now derive their view straight
 * from the returned snapshot (see `chaptersRead`, `seenCount`, `isChapterRead`).
 */
export function useProgress(): Progress {
  const [progress, setProgress] = useState<Progress>(() => ({ seen: {}, scores: {} }));

  useEffect(() => {
    setProgress(loadProgress());
    return onProgress(setProgress);
  }, []);

  return progress;
}
