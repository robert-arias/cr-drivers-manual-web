# Authoring content

You can add or edit chapters and questions **without touching any app code**.
Everything lives in two folders:

- `src/content/chapters/` — the prose, in MDX
- `src/questions/` — the practice questions, in TypeScript

A chapter is **two files that share a slug**. The slug is the chapter's URL
(`/capitulos/<slug>`) and the key that links the prose to its questions. Use a
zero-padded, kebab-case name like `04-senales-horizontales`.

## 1. The prose — `src/content/chapters/<slug>.mdx`

```mdx
---
num: '04'                     # chapter number shown in the UI
order: 4                      # sort order within the manual
title: 'Señales horizontales y semáforos'
blurb: 'Una frase que describe el capítulo. Aparece en las tarjetas y el resumen.'
# draft: true                 # optional — hides the chapter while you write it
---

## Primera sección

Texto normal del párrafo. <Keep>Esta oración es esencial y sobrevive en el
modo Resumen.</Keep> Esta parte es contexto y desaparece cuando el lector
activa el resumen.

- <Keep>Un punto clave de una lista.</Keep> con un detalle que se puede omitir.
- <Keep>Otro punto que conviene recordar.</Keep>

<Figure caption="Pie de figura explicando la imagen.">Etiqueta del marcador</Figure>

## Segunda sección

<Keep>Regla importante enunciada tal cual.</Keep> Desarrollo y ejemplos.

<Quote>Una cita textual, por ejemplo el artículo exacto de la ley.</Quote>
```

### Rules

- **Each `## H2` becomes one section** in the reader. The reader shows sections
  one at a time and builds its outline from these headings. Start the file at
  the first `## ` — don't put prose above it.
- **Frontmatter** must include `num`, `order`, `title`, `blurb`. Add
  `draft: true` to keep a chapter out of the site while you work on it.
- The **section teaser** shown on the chapter overview is generated
  automatically from the first paragraph — you don't write it.

### The MDX components

These are available in every chapter file automatically (no import):

| Component | Use |
| --- | --- |
| `<Keep>…</Keep>` | Marks text as **essential**. In *Resumen* mode everything **not** wrapped in `<Keep>` is removed. Wrap the sentence(s) that must survive. |
| `<Figure caption="…">Label</Figure>` | A captioned illustration. Renders a labelled placeholder frame; pass `src="/path.png" alt="…"` to show a real image. Hidden in *Resumen* mode. |
| `<Quote>…</Quote>` | A pull quote (e.g. the literal wording of a law). Hidden in *Resumen* mode. |

**Tip on `<Keep>`:** think of it as writing the summary in place. Read only the
`<Keep>` fragments back to back — they should form a coherent, minimal version
of the section. Keep punctuation with the fragment (e.g. `…prohibición<Keep>.</Keep>`)
so the summary reads cleanly.

## 2. The questions — `src/questions/<slug>.ts`

```ts
import type { Question } from '@/lib/types';

const questions: Question[] = [
  {
    q: '¿Texto de la pregunta?',
    options: [
      'Opción A',
      'Opción B',
      'Opción C',
      'Opción D',
    ],
    answer: 1,                 // zero-based index of the correct option (here: B)
    why: 'Explicación que se muestra después de responder.',
    src: 'Primera sección',    // MUST match a `## H2` title in the chapter MDX
    d: 2,                      // difficulty: 1 Fácil · 2 Media · 3 Difícil
  },
  // …more questions
];

export default questions;
```

### Rules

- `answer` is a **zero-based** index into `options`.
- `src` **must exactly match a section heading** (`## H2`) in the chapter's MDX.
  It's what powers the "Fuente" link that jumps the reader to the right section,
  so a typo breaks that link.
- `d` (difficulty) is optional and defaults to `2` (Media). It drives the
  practice builder's difficulty filter.

## 3. Register the questions

Add the new file to `src/questions/index.ts`:

```ts
import c04 from './04-senales-horizontales';

export const QUESTIONS: Record<string, Question[]> = {
  // …existing entries
  '04-senales-horizontales': c04,
};
```

That's the only wiring needed. The chapter now appears in the index, the reader,
the per-chapter practice, and the mixed exam automatically.

## Announcing a chapter before it exists

To show a chapter as "Próximamente" (greyed out in the index) before you write
it, add an entry to `UPCOMING` in `src/lib/config.ts`:

```ts
export const UPCOMING: UpcomingChapter[] = [
  { num: '05', title: '…', blurb: '…' },
];
```

Remove it from `UPCOMING` once the real MDX + questions files exist.

## Before you commit

```bash
npm run check   # type-checks your questions file and the schema
npm run build   # confirms the MDX renders and sections resolve
```

If `src` in a question doesn't match any section heading, the "Fuente" link for
that question won't resolve — double-check the exact heading text (accents
included).
