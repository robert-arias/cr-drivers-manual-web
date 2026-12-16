# Authoring content

You can add or edit chapters and questions **without touching any app code**.
Everything lives in two folders:

- `src/content/chapters/` — the prose, in MDX
- `src/content/questions/` — the practice questions, in JSON

A chapter is **two files that share a slug**. The slug is the chapter's URL
(`/capitulos/<slug>`) and the key that links the prose to its questions. Use a
zero-padded, kebab-case name like `04-senales-horizontales`.

## The manual chapters are imported, not hand-written

The chapters transcribed from the official manual live in the `cr-drivers-manual-content`
repository (Markdown, one file per section, plus `preguntas/*.json`). They are
never committed here: `scripts/import-manual.mjs` generates them into the
git-ignored `src/content/chapters/manual/` and `src/content/questions/manual/`,
rebuilding both folders on every run. It runs on `npm install`, `npm run dev`
and `npm run build` (skipped with a warning if `../cr-drivers-manual-content` is missing),
and strictly in CI. To pick up source edits while the dev server runs:

```sh
npm run content:import   # reads ../cr-drivers-manual-content/MD (override with MANUAL_DIR)
```

Entry ids ignore the `manual/` folder, so a generated chapter's slug is still its
source folder name. Two tags in the source control it:

- `<Keep>` passes through to the reader's Resumen mode (see below).
- `<Ignore>…</Ignore>` is removed before anything reaches the site: inline, e.g.
  the numbering in `## <Ignore>4. </Ignore>Intersecciones`, or as a block with
  each tag on its own line (the learning activities).

Source sections longer than 175 lines (after `<Ignore>` is removed) with two or
more `##` sub-topics are split into one reader section per sub-topic, each
labelled with the original title through `<SectionParent>`.

The rest of this guide describes the formats themselves, which also apply to
any chapter you write by hand.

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
| `<Keep>…</Keep>` | Marks text as **essential**. In *Resumen* mode everything **not** wrapped in `<Keep>` is removed. Wrap the sentence(s) that must survive. Add `short="…"` to show a condensed wording in *Resumen* mode instead of the full one. |
| `<Figure caption="…">Label</Figure>` | A captioned illustration. Renders a labelled placeholder frame; pass `src="/path.png" alt="…"` to show a real image. Hidden in *Resumen* mode. |
| `<Quote>…</Quote>` | A pull quote (e.g. the literal wording of a law). Hidden in *Resumen* mode. |

**Tip on `<Keep>`:** think of it as writing the summary in place. Read only the
`<Keep>` fragments back to back — they should form a coherent, minimal version
of the section. Keep punctuation with the fragment (e.g. `…prohibición<Keep>.</Keep>`)
so the summary reads cleanly.

Where `<Keep>` can go:

- **Inside a paragraph or list item**, around any part of it:
  `Contexto. <Keep>Lo esencial.</Keep>` or `- <Keep>Un punto.</Keep> detalle`.
- **Around a whole paragraph on its own line**: `<Keep>Todo el párrafo.</Keep>`.
- **Around a block** (several paragraphs, a whole list) with the tags on their own
  lines and blank lines inside. Every paragraph and list item in it is kept.
- **Nested blocks** (sub-lists, indented paragraphs of a list item) are filtered
  on their own: tag them like any other paragraph or list item.

Headings and tables always show in *Resumen* mode, so they don't need tags. A
paragraph, list item, list or blockquote with nothing kept disappears entirely,
and so do the `---` rules that framed a dropped note.

**`short`** — when cutting can't make a fragment brief or readable, give the
summary its own wording. It replaces only what the `<Keep>` wraps, so leave out
punctuation that sits outside the tag:

```mdx
La licencia <Keep short="B-1: vehículos de hasta 4000 kg">B-1 autoriza a conducir
vehículos de hasta 4000 kilogramos de peso bruto o PMA…</Keep><Keep>.</Keep>
```

## 2. The questions — `src/content/questions/<slug>.json`

One JSON file per chapter, named with the same slug. It's an object with the
chapter slug and an array of questions:

```json
{
  "chapter": "04-senales-horizontales",
  "questions": [
    {
      "id": "04-01",
      "q": "¿Texto de la pregunta?",
      "options": [
        { "id": "a", "text": "Opción A" },
        { "id": "b", "text": "Opción B" },
        { "id": "c", "text": "Opción C" },
        { "id": "d", "text": "Opción D" }
      ],
      "answer": "b",
      "why": "Explicación que se muestra después de responder.",
      "src": "Primera sección",
      "d": 2
    }
  ]
}
```

### Rules

- **`chapter`** must equal the file name (the chapter's slug).
- **`id`** — a stable, unique identifier per question. Convention:
  `<chapter-number>-<NN>` (e.g. `04-01`). **Never renumber or reuse an id** once
  it's published: saved progress and future analytics reference it.
- **`options`** — each has its own `id` (unique within the question) and `text`.
  The id travels with the option, so the display order can be shuffled without
  affecting grading. Allow 2–6 options.
- **`answer`** is the **`id` of the correct option** — not a position. (`"b"`
  above, regardless of where option B is listed.)
- **`src`** must **exactly match a section heading** (`## H2`) in the chapter's
  MDX, accents included. It powers the "Fuente" link that jumps the reader to the
  right section, so a typo breaks that link.
- **`d`** (difficulty) is optional, defaults to `2`: `1` Fácil · `2` Media ·
  `3` Difícil. It drives the practice builder's difficulty filter.
- **`tags`** (optional) — free-form labels reserved for later analytics. Omit for
  now.

## 3. That's it — no registration

The questions collection auto-discovers every `src/content/questions/*.json`
file, so there's nothing to wire up. Name the file `<slug>.json`, set `chapter`
to the matching slug, and the questions appear in the per-chapter practice and
the mixed exam automatically.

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
npm run check   # validates every question against the collection schema
npm run build   # confirms the MDX renders and sections resolve
npm test        # checks each question's `src` matches a section heading
```

`npm run check` runs the questions schema over every file, so a malformed
question — a duplicate option id, an `answer` that matches no option, a missing
field — fails here instead of shipping. The `src` ↔ heading coupling can't be
expressed in the schema (it crosses into the MDX), so the `content-integrity`
test guards it: if `src` doesn't match any section heading, `npm test` fails and
names the offending question. Double-check the exact heading text, accents
included.
