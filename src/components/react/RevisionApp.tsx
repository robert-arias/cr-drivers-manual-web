import type { StudyManifest } from '@/study/manifest';
import { useHistory } from '@/history/useHistory';
import { withBase } from '@/site/url';
import QuizResults from './QuizResults';

/** A saved run reopened from the history (`?id=<attempt id>`). */
export default function RevisionApp({ manifest }: { manifest: StudyManifest }) {
  // client:only: storage and the URL are read on the first render, so the
  // review appears in one go instead of after a blank frame.
  const { history } = useHistory({ immediate: true });
  const id = new URLSearchParams(location.search).get('id');
  const attempt = id ? history.attempts.find((a) => a.id === id) : undefined;
  if (!attempt) {
    return (
      <main className="practice island-in" id="main">
        <h1>No encontramos esa práctica.</h1>
        <p className="practice__lede">
          Puede que la hayás borrado, o que la hayás hecho en otro navegador: el historial se guarda
          solo en el que usaste.
        </p>
        <a className="btn btn--primary" href={withBase('/practica/historial')}>
          Ver el historial
        </a>
      </main>
    );
  }

  return (
    <div className="island-in">
      <QuizResults attempt={attempt} manifest={manifest} from="history" />
    </div>
  );
}
