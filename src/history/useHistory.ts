import { useEffect, useState } from 'react';
import { loadHistory, onHistory, type History } from './history';

/**
 * Live quiz history for an island.
 *
 * - Server-rendered islands (`client:load`): leave `immediate` off. The first
 *   render is empty, matching the server HTML, and the stored history loads
 *   after mount; `loaded` says when it has.
 * - `client:only` islands have no server HTML to match, so pass
 *   `immediate: true`: the first render already has the stored history, with
 *   no blank frame in between.
 */
export function useHistory({ immediate = false } = {}): { history: History; loaded: boolean } {
  const [state, setState] = useState<{ history: History; loaded: boolean }>(() =>
    immediate
      ? { history: loadHistory(), loaded: true }
      : { history: { attempts: [] }, loaded: false },
  );

  useEffect(() => {
    if (!immediate) setState({ history: loadHistory(), loaded: true });
    return onHistory((history) => setState({ history, loaded: true }));
  }, [immediate]);

  return state;
}
