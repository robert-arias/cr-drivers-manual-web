import { useMemo } from 'react';
import { chaptersRead } from '@/progress/progress';
import { useProgress } from '@/progress/useProgress';
import type { ChapterNav } from '@/study/chapters';

/** "N de M capítulos leídos · X% de aciertos en K preguntas". Hidden until
    there is progress to report. */
export default function ProgressLine({
  chapters,
  total,
}: {
  chapters: ChapterNav[];
  total: number;
}) {
  const p = useProgress();

  const text = useMemo(() => {
    const read = chaptersRead(p, chapters);
    if (read === 0) return null;
    const totals = Object.values(p.scores).reduce(
      (a, s) => ({ c: a.c + s.correct, t: a.t + s.total }),
      { c: 0, t: 0 },
    );
    const acc = totals.t
      ? `  ·  ${Math.round((totals.c / totals.t) * 100)}% de aciertos en ${totals.t} preguntas`
      : '';
    return `${read} de ${total} capítulos leídos${acc}`;
  }, [p, chapters, total]);

  if (!text) return null;
  return <p className="progress-line">{text}</p>;
}
