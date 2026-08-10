import { chaptersRead } from '@/lib/progress';
import { useProgress } from '@/lib/useProgress';
import type { ChapterNav } from '@/lib/study';

interface Props {
  chapters: ChapterNav[];
  total: number;
}

/** The "Empezar/Continuar → · N de M capítulos leídos" line on the home card. */
export default function HomeTrackCta({ chapters, total }: Props) {
  const p = useProgress();

  const read = chaptersRead(p, chapters);
  const label = read ? 'Continuar' : 'Empezar';
  const status = read ? `${read} de ${total} capítulos leídos` : 'Ocho capítulos · disponible';

  return (
    <span className="track-cta">
      <span className="track-cta__label">{label} →</span>
      <span className="track-cta__status">{status}</span>
    </span>
  );
}
