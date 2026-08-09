import { useEffect, useState } from 'react';
import { loadProgress, onProgress, seenCount, type Progress } from '@/lib/progress';

interface Props {
  chapters: { slug: string; sections: number }[];
  total: number;
}

/** The hairline progress bar at the very top of the header. */
export default function ReadProgress({ chapters, total }: Props) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const compute = (p: Progress) => {
      const read = chapters.filter(
        (c) => c.sections > 0 && seenCount(p, c.slug) >= c.sections,
      ).length;
      setPct(total ? Math.round((read / total) * 100) : 0);
    };
    compute(loadProgress());
    return onProgress(compute);
  }, [chapters, total]);

  return (
    <div className="read-progress" aria-hidden="true">
      <div className="read-progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
