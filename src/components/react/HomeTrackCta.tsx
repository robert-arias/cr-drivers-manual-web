import { useEffect, useState } from 'react';
import { loadProgress, onProgress, seenCount, type Progress } from '@/lib/progress';
import type { ChapterNav } from '@/lib/study';

interface Props {
  chapters: ChapterNav[];
  total: number;
}

/** The "Empezar/Continuar → · N de M capítulos leídos" line on the home card. */
export default function HomeTrackCta({ chapters, total }: Props) {
  const [label, setLabel] = useState('Empezar');
  const [status, setStatus] = useState('Ocho capítulos · disponible');

  useEffect(() => {
    const compute = (p: Progress) => {
      const read = chapters.filter(
        (c) => c.sectionCount > 0 && seenCount(p, c.slug) >= c.sectionCount,
      ).length;
      setLabel(read ? 'Continuar' : 'Empezar');
      setStatus(read ? `${read} de ${total} capítulos leídos` : 'Ocho capítulos · disponible');
    };
    compute(loadProgress());
    return onProgress(compute);
  }, [chapters, total]);

  return (
    <span className="track-cta">
      <span className="track-cta__label">{label} →</span>
      <span className="track-cta__status">{status}</span>
    </span>
  );
}
