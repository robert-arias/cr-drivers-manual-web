import { seenCount } from '@/progress/progress';
import { useProgress } from '@/progress/useProgress';

interface Band {
  slug: string;
  num: string;
  sections: number;
}

/** The strip at the very top of the header: one band per chapter, each filling
    in its own colour as its sections are read. Announced chapters stay empty. */
export default function ReadProgress({ bands }: { bands: Band[] }) {
  const p = useProgress();

  return (
    <div className="read-progress" aria-hidden="true">
      {bands.map((b) => {
        const pct = b.sections ? Math.min(1, seenCount(p, b.slug) / b.sections) : 0;
        return (
          <span
            key={b.num}
            className="read-progress__band"
            data-ch={b.num}
            style={{ ['--p' as string]: pct }}
          />
        );
      })}
    </div>
  );
}
