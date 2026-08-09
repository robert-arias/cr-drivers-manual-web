import { useEffect, useState } from 'react';
import { loadProgress, onProgress, seenCount, type Progress } from '@/lib/progress';
import type { ChapterNav } from '@/lib/study';

/** "N de M capítulos leídos · X% de aciertos en K preguntas". Hidden until
    there is progress to report. */
export default function ProgressLine({
  chapters,
  total,
}: {
  chapters: ChapterNav[];
  total: number;
}) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const compute = (p: Progress) => {
      const read = chapters.filter(
        (c) => c.sectionCount > 0 && seenCount(p, c.slug) >= c.sectionCount,
      ).length;
      if (read === 0) {
        setText(null);
        return;
      }
      const totals = Object.values(p.scores).reduce(
        (a, s) => ({ c: a.c + s.correct, t: a.t + s.total }),
        { c: 0, t: 0 },
      );
      const acc = totals.t
        ? `  ·  ${Math.round((totals.c / totals.t) * 100)}% de aciertos en ${totals.t} preguntas`
        : '';
      setText(`${read} de ${total} capítulos leídos${acc}`);
    };
    compute(loadProgress());
    return onProgress(compute);
  }, [chapters, total]);

  if (!text) return null;
  return <p className="progress-line">{text}</p>;
}
