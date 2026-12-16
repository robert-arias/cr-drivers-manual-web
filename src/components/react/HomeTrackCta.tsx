import { chaptersRead } from '@/progress/progress';
import { useProgress } from '@/progress/useProgress';
import type { ChapterNav } from '@/study/chapters';

interface Props {
  chapters: ChapterNav[];
  total: number;
}

/** The "Empezar/Continuar → · N de M capítulos leídos" line on the home card. */
export default function HomeTrackCta({ chapters, total }: Props) {
  const p = useProgress();

  const read = chaptersRead(p, chapters);
  const label = read ? 'Continuar' : 'Empezar';
  const status = read ? `${read} de ${total} capítulos leídos` : `${total} capítulos · disponible`;

  return (
    <span className="track-cta">
      <span className="track-cta__label">
        {label}
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3.5 10h12M11 5l5 5-5 5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="track-cta__status">{status}</span>
    </span>
  );
}
