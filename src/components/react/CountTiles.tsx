import { countChoices } from '@/quiz/quiz';
import { withBase } from '@/site/url';

interface Props {
  /** A direct quiz set: 'all' or a chapter slug. */
  set: string;
  /** How many questions the set has. */
  available: number;
}

/**
 * One-tap starts on a sticker: a tile per question count (10, 20, 40 when the
 * set is bigger), one for all of them, and a field for any other amount. Plain
 * links and a GET form (which builds the same `?set=…&n=…` URL), so they render
 * as static HTML in Astro pages and work with no hydration.
 */
export default function CountTiles({ set, available }: Props) {
  const href = (n?: number) =>
    withBase(`/practica/examen?set=${encodeURIComponent(set)}${n ? `&n=${n}` : ''}`);

  const choices = countChoices(available);
  const fieldId = `count-${set}-other`;

  return (
    <div className="count-tiles">
      <p className="count-tiles__label" id={`count-${set}`}>
        ¿Cuántas preguntas?
      </p>
      <ul className="count-tiles__row" aria-labelledby={`count-${set}`}>
        {choices.map((n) => (
          <li key={n}>
            <a className="count-tile" href={href(n)}>
              <span className="count-tile__num numeral tabular">{n}</span>{' '}
              <span className="count-tile__unit">preguntas</span>
            </a>
          </li>
        ))}
        <li>
          <a className="count-tile" href={href()} aria-label={`Todas: ${available} preguntas`}>
            <span className="count-tile__num numeral tabular">{available}</span>{' '}
            <span className="count-tile__unit">todas</span>
          </a>
        </li>
      </ul>
      {choices.length > 0 && (
        <form className="count-other" action={withBase('/practica/examen')} method="get">
          <input type="hidden" name="set" value={set} />
          <label className="count-other__label" htmlFor={fieldId}>
            Otra cantidad
          </label>
          <input
            className="count-other__input tabular"
            id={fieldId}
            name="n"
            type="number"
            inputMode="numeric"
            min={1}
            max={available}
            placeholder={`1–${available}`}
            required
          />
          <button type="submit" className="count-other__go">
            Empezar
          </button>
        </form>
      )}
    </div>
  );
}
