import { useEffect, useRef, useState } from 'react';
import { loadProgress, onProgress, seenCount, type Progress } from '@/lib/progress';

interface Props {
  slug: string;
  sections: number;
}

/** The "Leído / En curso · n/m / Disponible" badge in a chapter row. */
export default function ChapterBadge({ slug, sections }: Props) {
  const [label, setLabel] = useState('Disponible');
  const [state, setState] = useState<'new' | 'progress' | 'done'>('new');
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const compute = (p: Progress) => {
      const seen = seenCount(p, slug);
      const done = sections > 0 && seen >= sections;
      setState(done ? 'done' : seen ? 'progress' : 'new');
      setLabel(done ? 'Leído' : seen ? `En curso · ${seen}/${sections}` : 'Disponible');
    };
    compute(loadProgress());
    return onProgress(compute);
  }, [slug, sections]);

  // Colour the row number green once the chapter is fully read.
  useEffect(() => {
    ref.current?.closest('[data-chapter-row]')?.setAttribute('data-read', String(state === 'done'));
  }, [state]);

  return (
    <span ref={ref} className="ch-status" data-state={state}>
      {label}
    </span>
  );
}
