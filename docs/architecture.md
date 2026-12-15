# Architecture

This document explains how the app is built and the reasoning behind the main
decisions. For authoring content see
[content-authoring.md](content-authoring.md); for colours and fonts see
[theming.md](theming.md).

## Philosophy

The site is **content-first**. The valuable, durable part is the manual text and
the questions; the app around it is an enhancement. That leads to three
principles:

1. **Ship HTML, not an app.** Every page is prerendered to static HTML at build
   time (SSG). It reads and ranks well, loads instantly, and works with
   JavaScript disabled.
2. **Add interactivity as islands.** Only the genuinely interactive pieces are
   React components hydrated in the browser. The rest is plain HTML/CSS with no
   JavaScript.
3. **No backend.** There is no server or database. User state lives in
   `localStorage`. The build output is a folder of static files.

## Rendering model

Astro renders each page to static HTML. Within a page you can drop in a
component from a UI framework (here, React) and mark it with a `client:*`
directive; Astro ships just that component's JavaScript and **hydrates** it in
the browser. Everything else stays static. These hydrated components are called
*islands*.

| Area | How it renders |
| --- | --- |
| Home, chapter index, About | Static HTML (Astro) |
| Chapter **prose** | Static HTML, generated from MDX at build time |
| Header theme/motion/sound toggles | React island (`client:load`) |
| Reading-progress bar, status badges, CTAs | Small React islands (`client:idle` / `client:visible`) |
| Chapter reader chrome (pager, summary, mark-as-read) | React island driving the static prose |
| Practice builder | React island (`client:load`) |
| Quiz + results | React island (`client:only="react"`) |

The `client:*` directive controls *when* an island hydrates:

- `client:load` — immediately (header controls, practice builder).
- `client:idle` / `client:visible` — when the browser is idle or the element
  scrolls into view (progress badges — they aren't urgent).
- `client:only="react"` — never server-rendered, only rendered in the browser.
  Used for the quiz, whose entire state comes from the URL / `sessionStorage`,
  so there is nothing meaningful to prerender.

## Routing

File-based, under `src/pages/`:

| Route | File | Notes |
| --- | --- | --- |
| `/` | `index.astro` | Home / track selection |
| `/capitulos` | `capitulos/index.astro` | Chapter list |
| `/capitulos/<slug>` | `capitulos/[slug].astro` | One page per chapter, via `getStaticPaths()` |
| `/acerca` | `acerca.astro` | About + FAQ |
| `/practica` | `practica/index.astro` | Practice builder |
| `/practica/examen` | `practica/examen.astro` | Quiz + results |

## Content pipeline

```
src/content/chapters/*.mdx  ──(glob loader)──►  chapters collection
        │                                              │
        │ ## H2 headings                               │ frontmatter: num, title, blurb, order
        ▼                                              ▼
rehype-sectionize.mjs                          src/lib/study.ts helpers
   wraps each section in                        getChapters / getSections /
   <section data-section>                       getChapterNav / buildManifest
        │                                              │
        ▼                                              ▼
   rendered prose (HTML)                         data for islands (props)

src/content/questions/*.json ──(glob loader)──►  questions collection
                                                       │
                                                       ▼
                                    src/questions/index.ts (questionsFor adapter)
```

Key pieces:

- **Content collections** — `src/content.config.ts` defines two. `chapters`
  (a Zod schema over `num`, `title`, `blurb`, `order`, `draft`) whose entry `id`
  is the file name (e.g. `01-que-es-conducir`) — also the URL slug and the key
  linking to that chapter's questions — and `questions` (see below).
- **`rehype-sectionize.mjs`** — a small custom rehype plugin (wired in
  `astro.config.mjs`) that groups each `## H2` and the content beneath it into a
  `<section data-section data-title="…">`. This is what lets the reader page
  through sections and build its outline, while the raw MDX stays simple to
  author.
- **`remark-keep.mjs`** — a custom remark plugin (also wired in
  `astro.config.mjs`) that normalises `<Keep>` into inline `<Keep>` inside
  paragraphs and list items, the one shape summary mode reads (see below).
- **MDX components** — `src/components/mdx/` provides `<Keep>`, `<Figure>`, and
  `<Quote>`, passed to `<Content components={…} />` in the chapter page so
  authors can use them without imports. `<Keep>` marks the text that survives
  summary mode.
- **Questions** — a JSON data collection: one `src/content/questions/<slug>.json`
  per chapter, shaped `{ chapter, questions[] }` and validated by a Zod schema in
  `content.config.ts`, so a malformed question (duplicate option id, an `answer`
  matching no option, a missing field) fails the build. Each question carries a
  stable `id`, `options` with their own ids, and `answer` as an **option id**
  (not a position, so display order can shuffle safely). `src/questions/index.ts`
  is the sole adapter — `questionsFor(slug)` loads the collection and returns
  that chapter's `Question[]`; it's the one place that knows where questions come
  from, so moving them behind an API or database later touches only it. Kept
  separate from prose so contributors can edit either independently.
- **The manifest** — `buildManifest()` in `src/lib/study.ts` assembles a
  `StudyManifest` (chapters with their section titles + questions) that the
  quiz/practice islands receive as props. It's built at page-render time and
  serialised into the island's props, so the quiz needs no network request.

## The chapter reader

`ChapterReader.tsx` is the most involved island because it has to be interactive
**and** keep the prose as static, SEO-friendly HTML. The approach:

1. The chapter page renders the MDX prose into a plain `<div id="chapter-prose">`
   as a sibling of the reader island. Without JavaScript, the whole chapter is
   readable top to bottom.
2. On mount, the reader **relocates** that prose element into its own article
   column (`appendChild`). React never renders the prose into its virtual DOM —
   it only manipulates it imperatively — so React re-renders can't clobber it.
3. The reader then owns navigation: it shows one `[data-section]` at a time,
   builds the outline and the overview (section teasers are read from the first
   paragraph of each section in the DOM), tracks which sections are seen, and
   renders the prev/next pager and the end-of-chapter quiz call-to-action.

This "server-rendered content + React chrome that drives it" pattern is the
crux of getting both SSG content and app-like interactivity.

### Summary ("Resumen") mode

`src/lib/summary-controller.ts` animates a section into its summary. Text
wrapped in `<Keep>` is *essential*; everything else in a paragraph or list item
is *droppable*. Entering summary runs three beats — **redact** (droppable
fragments become black boxes, staggered), **erase** (they fade), **drop** (they
collapse and the surviving lines fall into place via a FLIP animation). Figures
and quotes are hidden wholesale, as are blocks left with nothing to show and the
`---` rules around a dropped note. A `<Keep short="…">` redacts its full wording
like dropped text and shows the short one in its place. Nested blocks (sub-lists,
paragraphs of a loose list item) are filtered on their own pass.

`src/lib/remark-keep.mjs` runs at build time so the controller only ever sees
inline `<Keep>` inside paragraphs and list items: it restores the paragraph MDX
strips from a whole-paragraph `<Keep>`, and turns a block `<Keep>` (around a
list or several paragraphs) into one inline `<Keep>` per paragraph. It's pure DOM/WAAPI work because it operates on
the prose React doesn't own, and it respects the motion preference (instant when
motion is off).

## The quiz engine

`QuizApp.tsx` handles the quiz flow and the results screen (one island, view
state). A session is described by a `QuizConfig` (`src/lib/quiz.ts`):

- **Direct sets** come from the URL: `?set=all` (mixed exam) or
  `?set=<chapterSlug>` (one chapter). Resolved from the manifest, timer off.
- **Custom sets** are built by the practice page, which writes a `QuizConfig`
  (chosen chapters/difficulties, shuffled pool, timer mode) to `sessionStorage`
  and navigates to `/practica/examen`.
- **Source links** — after answering, "Fuente" resolves the question's `src`
  (a section title) back to its chapter via the manifest and links to
  `/capitulos/<slug>?sec=…&from=quiz`. The current quiz state is saved to
  `sessionStorage` first, and the chapter shows a "Volver a la práctica" banner
  that restores it (`?resume=1`).

Correct answers trigger a particle burst and a colour sweep (motion permitting);
`race` mode counts down 30s per question. Keyboard: `1–4` to answer, `Enter` to
advance.

## State & persistence

Two independent slices of `localStorage`, both namespaced/versioned in
`src/lib/config.ts`:

- **Preferences** (`src/lib/prefs.ts`) — `theme`, `motion`, `sound`. To avoid a
  flash of the wrong theme, an inline script in `BaseLayout.astro` reads these
  and sets `data-theme` / `data-motion` / `data-sound` on `<html>` **before
  first paint**. The settings in the `MenuHub` island (the header's Menú) then keep
  them in sync. Sound is on by default.
- **Button sounds** (`src/lib/button-sounds.ts`) — one delegated listener plays
  the `hi75-soft` press/release clicks from the
  [button-sounds](https://buttons.joshwcomeau.com/) package on every button,
  switch and button-like link while `data-sound` is on. The MP3 is self-hosted
  at `public/sounds/hi75-soft.mp3` (copied from `node_modules/button-sounds/assets/`;
  copy again if you change the sound).
- **Progress** (`src/lib/progress.ts`) — which sections have been seen per
  chapter, and the latest score per quiz set. Writes dispatch a `cr:progress`
  event (and listen for cross-tab `storage` events) so any island on the page —
  the header progress bar, chapter badges, the reader — updates live.

## Theming & fonts

All colours are CSS custom properties in `src/styles/theme.css` (a light `:root`
block and a dark `[data-theme='dark']` block); components never hard-code a hex.
Fonts are self-hosted via Fontsource and imported in `BaseLayout.astro`. Details
in [theming.md](theming.md).

## Directory map

```
src/
├─ content/
│  ├─ chapters/*.mdx          # chapter prose (SSG)
│  └─ questions/*.json        # questions per chapter (JSON data collection)
├─ content.config.ts          # chapters + questions collection schemas
├─ questions/index.ts         # questionsFor adapter (collection → Question[])
├─ components/
│  ├─ Header/Footer/Wordmark.astro
│  ├─ mdx/                    # <Keep> <Figure> <Quote> for MDX
│  └─ react/                  # islands (.tsx)
├─ layouts/BaseLayout.astro   # <html> shell, fonts, no-flash theme init
├─ lib/                       # framework-agnostic logic
│  ├─ config.ts               # site text, nav, FAQs, upcoming chapters, storage keys
│  ├─ study.ts                # collection → chapter/quiz data + manifest
│  ├─ progress.ts prefs.ts sound.ts
│  ├─ quiz.ts                 # set-building, source resolution, timer helpers
│  ├─ summary-controller.ts   # Resumen animation
│  ├─ remark-keep.mjs         # <Keep> normalisation build step
│  └─ rehype-sectionize.mjs   # H2 → <section> build step
├─ pages/                     # routes
└─ styles/                    # theme.css + global.css + per-area CSS
```

## Build & deploy

`npm run build` emits a static site to `dist/`. There is no adapter and no
server runtime — deploy `dist/` to any static host. Set `site` in
`astro.config.mjs` to the production URL first; it feeds the sitemap and
canonical URLs.
