import { isChapterRead } from '@/lib/progress';
import { useProgress } from '@/lib/useProgress';

interface Props {
  chapters: { slug: string; sections: number }[];
  total: number;
}

/** The hairline progress bar at the very top of the header. */
export default function ReadProgress({ chapters, total }: Props) {
  const p = useProgress();

  const read = chapters.filter((c) => isChapterRead(p, c.slug, c.sections)).length;
  const pct = total ? Math.round((read / total) * 100) : 0;

  return (
    <div className="read-progress" aria-hidden="true">
      <div className="read-progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
