import { seenCount } from '@/progress/progress';
import { useProgress } from '@/progress/useProgress';
import type { ChapterNav } from '@/study/chapters';
import { withBase } from '@/site/url';

/** The "Empezar / Continuar" button + hint on the chapter index. */
export default function StartCta({ chapters }: { chapters: ChapterNav[] }) {
  const p = useProgress();

  const target =
    chapters.find((c) => seenCount(p, c.slug, c.sectionCount) < c.sectionCount) ?? chapters[0];
  const anyRead = chapters.some((c) => seenCount(p, c.slug, c.sectionCount) > 0);
  const label = anyRead ? 'Continuar' : 'Empezar';

  if (!target) return null;

  return (
    <div className="start-cta">
      <a className="btn btn--primary" href={withBase(`/capitulos/${target.slug}`)}>
        {label}
      </a>
      <span className="start-cta__hint">
        Capítulo {target.num} · {target.title}
      </span>
    </div>
  );
}
