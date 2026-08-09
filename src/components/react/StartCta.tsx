import { useEffect, useState } from 'react';
import { loadProgress, onProgress, seenCount, type Progress } from '@/lib/progress';
import type { ChapterNav } from '@/lib/study';

/** The "Empezar / Continuar" button + hint on the chapter index. */
export default function StartCta({ chapters }: { chapters: ChapterNav[] }) {
  const [target, setTarget] = useState(chapters[0]);
  const [label, setLabel] = useState('Empezar');

  useEffect(() => {
    const compute = (p: Progress) => {
      const firstUnread =
        chapters.find((c) => seenCount(p, c.slug) < c.sectionCount) ?? chapters[0];
      const anyRead = chapters.some((c) => seenCount(p, c.slug) > 0);
      setTarget(firstUnread);
      setLabel(anyRead ? 'Continuar' : 'Empezar');
    };
    compute(loadProgress());
    return onProgress(compute);
  }, [chapters]);

  if (!target) return null;

  return (
    <div className="start-cta">
      <a className="btn btn--primary" href={`/capitulos/${target.slug}`}>
        {label}
      </a>
      <span className="start-cta__hint">Capítulo {target.num} · {target.title}</span>
    </div>
  );
}
