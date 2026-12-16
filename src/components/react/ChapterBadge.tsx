import { useEffect, useRef } from 'react';
import { seenCount, isChapterRead } from '@/progress/progress';
import { useProgress } from '@/progress/useProgress';

interface Props {
  slug: string;
  sections: number;
}

/** The "Leído / En curso · n/m / Disponible" badge in a chapter row. */
export default function ChapterBadge({ slug, sections }: Props) {
  const p = useProgress();
  const ref = useRef<HTMLSpanElement>(null);

  const seen = seenCount(p, slug, sections);
  const done = isChapterRead(p, slug, sections);
  const state: 'new' | 'progress' | 'done' = done ? 'done' : seen ? 'progress' : 'new';
  const label = done ? 'Leído' : seen ? `En curso · ${seen}/${sections}` : 'Disponible';

  // Punch the row's sticker tile once the chapter is fully read.
  useEffect(() => {
    ref.current?.closest('[data-chapter-row]')?.setAttribute('data-read', String(state === 'done'));
  }, [state]);

  return (
    <span ref={ref} className="ch-status" data-state={state}>
      <span className="ch-status__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
