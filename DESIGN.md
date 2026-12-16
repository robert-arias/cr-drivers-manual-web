---
name: Manual de Conducción
description: Free driving-theory study manual for Costa Rica, one colour per chapter like a windshield marchamo.
colors:
  ch-01-red-orange: "#ff5a36"
  ch-01-deep: "#c2361a"
  ch-02-blue: "#5b8cff"
  ch-02-deep: "#2a55d6"
  ch-03-yellow: "#f5bd0a"
  ch-03-deep: "#8a6500"
  ch-04-green: "#25c27a"
  ch-04-deep: "#127a48"
  ch-05-fuchsia: "#ff5fa2"
  ch-05-deep: "#c0266a"
  ch-06-teal: "#22c3c9"
  ch-06-deep: "#0b7c81"
  ch-07-violet: "#a487ff"
  ch-07-deep: "#6a45d9"
  ch-08-orange: "#ff8f2e"
  ch-08-deep: "#b35500"
  on-field: "#111111"
  paper: "#ffffff"
  paper-2: "#f2f2f0"
  ink: "#111111"
  on-ink: "#ffffff"
  body: "#1d1d1d"
  soft: "#474747"
  mute: "#686868"
  faint: "#a3a3a0"
  rule: "#e3e3e0"
  rule-2: "#c8c8c4"
  select: "#ffe27a"
  ok: "#127a48"
  ok-field: "#25c27a"
  ok-bg: "#e3f7ec"
  bad: "#c2361a"
  bad-field: "#ff5a36"
  bad-bg: "#ffece6"
  paper-dark: "#141414"
  paper-2-dark: "#1f1f1e"
  ink-dark: "#f1f1ee"
  body-dark: "#dededa"
typography:
  numeral:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "168px"
    fontWeight: 900
    lineHeight: 0.78
    letterSpacing: "-0.05em"
    fontFeature: "tnum"
    fontVariation: "'wdth' 125"
  display:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(44px, 7.4vw, 92px)"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 120"
  headline:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "46px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 106"
  body:
    fontFamily: "Atkinson Hyperlegible Next Variable, Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.7
  ui:
    fontFamily: "Atkinson Hyperlegible Next Variable, Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.25
  button:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 110"
  microprint:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "6.5px"
    fontWeight: 700
    lineHeight: 1.38
    letterSpacing: "0.14em"
rounded:
  sticker: "22px"
  sticker-phone: "18px"
  tile: "16px"
  ctl: "12px"
  pill: "999px"
spacing:
  gutter: "28px"
  gutter-phone: "18px"
  measure: "1180px"
  measure-read: "680px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.ctl}"
    padding: "14px 26px"
    height: "52px"
  button-primary-chapter:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ch-03-yellow}"
  button-ink:
    backgroundColor: "{colors.on-field}"
    textColor: "{colors.ch-03-yellow}"
    typography: "{typography.button}"
    rounded: "{rounded.ctl}"
    padding: "14px 26px"
    height: "52px"
  button-ghost:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.ctl}"
    padding: "14px 26px"
    height: "52px"
  button-ghost-hover:
    backgroundColor: "{colors.paper-2}"
  sticker:
    backgroundColor: "{colors.ch-03-yellow}"
    textColor: "{colors.on-field}"
    rounded: "{rounded.sticker}"
    padding: "22px 24px 24px"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.soft}"
    typography: "{typography.label}"
    rounded: "{rounded.ctl}"
    padding: "8px 14px 8px 12px"
    height: "48px"
  chip-on:
    backgroundColor: "{colors.ch-03-yellow}"
    textColor: "{colors.on-field}"
  read-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "6px 16px 6px 8px"
    height: "44px"
  read-chip-on:
    backgroundColor: "{colors.ch-03-yellow}"
    textColor: "{colors.on-field}"
  quiz-option:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ctl}"
    padding: "12px 16px 12px 12px"
    height: "60px"
  quiz-option-correct:
    backgroundColor: "{colors.ok-bg}"
    textColor: "{colors.ink}"
  quiz-option-wrong:
    backgroundColor: "{colors.bad-bg}"
    textColor: "{colors.ink}"
---

# Design System: Manual de Conducción

## Overview

**Creative North Star: "Marchamo Colours"**

Every chapter is issued its own colour, the way each year's marchamo is issued its own colour on the windshield. The reader always knows which chapter they are in from two signals together: the chapter's field colour and a giant wide-black numeral. Everything else is white paper (near-black in dark mode) and ink. A chapter screen carries exactly two inks, its colour and ink; neutral pages fall back to ink alone, so they stay two-ink as well.

The material language is the windshield sticker and the ticket punch. Chapter mastheads, the chapter-end practice panel, the quiz card, results card and the simulacro panel are die-cut sticker fields: generous radius, an inset hairline border, and a line of running microprint cutting through that border. Progress is a mark, not a hue: a section that has been read is punched (a filled segment with a hole), the section you are on has a folded corner, a wrong answer is slashed. Sections appear as a punched track whose segment lengths are their real reading time.

The world was built as a replacement for a white study app with one green accent, serif headings and mono labels; that look is an anti-reference. Rounded generic cards, a single brand accent and small uppercase labels above headings do not belong here.

**Key Characteristics:**
- Eight saturated chapter field colours, each with a deep variant that is safe as text on white.
- Two inks per screen: the chapter colour and ink. Never a third chapter colour in a resting state.
- Archivo, wide (106–125% width) and black, for numerals and headings; Atkinson Hyperlegible Next for reading and UI.
- Sticker fields with inset microprint borders; punched tracks; folded corners.
- Flat: outlines (1.5px ink) and fills do the work; no drop shadows.
- One snap curve with a single overshoot for anything that lands; one ease-out for everything that fades or fills.

## Colors

Paper, ink and eight issued colours: the palette is a windshield, not a brand.

### Primary (chapter fields)
- **Red-orange** (#ff5a36, deep #c2361a): chapter 01.
- **Blue** (#5b8cff, deep #2a55d6): chapter 02.
- **Yellow** (#f5bd0a, deep #8a6500): chapter 03.
- **Green** (#25c27a, deep #127a48): chapter 04.
- **Fuchsia** (#ff5fa2, deep #c0266a): chapter 05.
- **Teal** (#22c3c9, deep #0b7c81): chapter 06.
- **Violet** (#a487ff, deep #6a45d9): chapter 07.
- **Orange** (#ff8f2e, deep #b35500): chapter 08.

Component tokens in the frontmatter show chapter 03 (yellow) as the representative field; in code they resolve through the chapter context. Components never name a chapter hex. Any element with `data-ch="NN"` resolves three context tokens for everything inside it: `--ch` (the field colour: stickers, tracks, chips, switches), `--on-ch` (text on that field, always `--on-field` #111 in both themes) and `--ch-text` (the colour used as text on paper; the deep variant in light mode, the field itself in dark mode). Outside a chapter all three fall back to ink and on-ink.

### Neutral
- **Paper** (#fff; dark #141414): the page and the reading column.
- **Paper 2** (#f2f2f0; dark #1f1f1e): hover and pressed fills, inert panels.
- **Ink** (#111; dark #f1f1ee): headings, outlines (`--line`), the primary button field, the second ink of every screen.
- **Body** (#1d1d1d; dark #dededa): reading text.
- **Soft** (#474747), **Mute** (#686868): ledes and metadata; mute holds 4.5:1 on paper.
- **Faint** (#a3a3a0): decorative only, never text.
- **Rule** (#e3e3e0) and **Rule 2** (#c8c8c4): hairlines and resting control outlines.
- **Select** (#ffe27a): text selection.

### State
- **Correct**: text #127a48 (`--ok`), field #25c27a, background #e3f7ec.
- **Incorrect**: text #c2361a (`--bad`), field #ff5a36, background #ffece6.

### Named Rules
**The Two Inks Rule.** A chapter screen uses its chapter colour and ink, nothing else. Quiz screens take the colour of the current question's chapter (`data-ch` on `<main>`); mixed results stay ink. The only sanctioned exception is the momentary correct-answer sweep, which passes through other chapter colours for under two seconds and settles back.

**The Colour Never Alone Rule.** Chapter colour always travels with its numeral (masthead, chapter tile, chip numeral, windshield tile, quiz card). Colour is never the only carrier of identity or state.

**The Deep for Text Rule.** A chapter colour used as text or link hover on paper uses `--ch-text` (the deep variant), never the field colour; text on a field is always `--on-ch`.

## Typography

**Display Font:** Archivo Variable (fallback Archivo, Arial Narrow, sans-serif), used wide via `font-stretch` 104–125% and heavy (700–900). It carries numerals, headings, buttons, labels and every piece of metadata.
**Body Font:** Atkinson Hyperlegible Next Variable (fallback system-ui), for reading and running UI text; chosen for legibility on a phone in short sessions.

Both are self-hosted through Fontsource and imported in `src/layouts/BaseLayout.astro`. Headings (`h1`–`h3`) default to Archivo 800 at 108% width, -0.022em tracking, `text-wrap: balance`.

### Hierarchy
- **Numeral** (900, 125% width, 168px; 124px on phones; line-height 0.78, -0.05em, tabular): the chapter numeral on the masthead. Smaller instances: results score 150/110px, chapter tile 46px, quiz card 36px, windshield tiles 20–30px.
- **Display** (900, 120% width, clamp(44px, 7.4vw, 92px), 0.95, -0.04em): home hero. Page heroes use 60–64px (40–42px on phones) at 118% width.
- **Headline** (800, 112% width, 46px; 32px on phones; line-height 1, -0.03em): chapter title on the masthead.
- **Title** (800, 106% width, 34px; 27px on phones; 1.08, -0.025em): section H2s, panel headings, quiz question (30/23px).
- **Body** (400, 19px; 18px on phones; line-height 1.7, measure 680px): chapter prose. List items 18/17px at 1.65. Ledes 19–21px in `--soft`.
- **UI** (400, 17px, 1.5): base body text.
- **Label** (Archivo 700, 13–15px): position lines, counts, chips, status, back links. Numbers in labels and counts are tabular.
- **Button** (Archivo 800, 110% width, 17px, -0.01em).
- **Microprint** (Archivo 700, 6.5px, 0.14em, uppercase, `aria-hidden`): running text inside sticker borders only.

### Named Rules
**The Microprint Is Border Rule.** Uppercase tracked text exists only as sticker microprint: repeated, decorative, hidden from assistive tech, sitting in the border line. It is never a label, kicker or eyebrow above a heading.

## Layout

- Wide content max-width 1180px (`--measure`); reading column 680px (`--measure-read`, about 68ch at 18px); gutter 28px, 18px under 620px.
- Breakpoints observed: 940px (reader drops the 224px outline rail; home tracks go single-column), 620px (phone sizes, header unpins, the trail's chapter chip keeps only its number, sticker radius 18px), 480px (timer chips stack, results rows stack).
- Reader: a two-column grid (224px sticky outline rail, 56px gap, article up to 760px) on desktop; a single column on phones with the sticky bottom action bar (Resumen switch, previous, Siguiente) breaking out to the screen edges.
- One section per screen; paging snaps in from the side.
- Lists of things (chapter index, overview, results review, recent scores) are ruled lists: a 1.5px ink rule on top, 1px `--rule` hairlines between rows, not cards.
- Vertical rhythm is hand-tuned in px rather than a spacing scale; common steps are 8, 12, 14, 18, 22, 28, 36, 40, 56 and 96px (page bottom padding).

## Elevation & Depth

Flat. Depth is made with outlines and fills, never shadows: ink outlines at 1.5px (`--line`), filled sticker fields, punched holes. The sticky header uses a translucent paper (`--header`, 92%) with a 12px backdrop blur on desktop only.

**Shadow Vocabulary** (structural rings and underlines only):
- `0 0 0 1.5px var(--line)`: outline ring on the small chapter-colour marks (list bullets, the outline rail's punch).
- `inset 0 0 0 1.5px var(--on-ch)`: rim of the punch hole on a chapter tile.

**The No Lift Rule.** Nothing floats. If an element needs to stand out it gets an ink outline or a field fill, not a drop shadow.

## Shapes

- Stickers: 22px radius (18px on phones), with an inset border 8px in at radius minus 7px. Chapter tiles 16px (inset 5px, 11px), windshield tiles 10px, verdict panel 16px.
- Controls: 12px (`--r-ctl`) for buttons, chips, quiz options and outline items; 9px for option keys; 10px for the trail's chapter chip; 999px for the Menú button.
- Pills (999px): read chip, licence and difficulty tags, chip counts.
- Circles: section numbers, punches, verdict icons.
- Punched segments: fully rounded (height / 2); the current segment trades its top-right radius for a 3px corner and a folded flap.
- Not-yet-available things are drawn with a dashed `--rule-2` outline (chapter tiles, the Motocicleta track, outline items without a section).

**The Punch Not Paint Rule.** State is a mark. Read = a filled shape with a hole; current = folded corner or heavier ink outline; wrong = diagonal slashes. A state change never relies on a colour shift alone.

## Components

### Sticker
The signature surface: a die-cut field in `--ch` with `--on-ch` text, 22px radius, padding 22px 24px 24px, an inset 1px border at 38% `--on-ch`, and a microprint line cutting the top border. Used for the chapter masthead (numeral, counts, title, punched track), chapter-end practice panel, quiz card, results card, and the simulacro panel and home practice panel (ink stickers, since they sit outside a chapter).

### Punched Track
Signature progress component. One segment per section, `flex` grown by reading time, 16px tall (20px on the masthead, 18px on phones), 1.5px outline. A short section still gets a real pill, at least twice as long as it is tall; when the track can't give every pill that, all pills share it equally. A pill narrower than 36px switches to the compact fold and left punch on its own (a container query on the pill), in the strip or the grid. Read fills the segment and scales in a hole with the snap curve; current folds the top-right corner. `.punch--paper` swaps the colours for use on paper. Past 12 sections the pills no longer fit one row on a phone, so `.punch--grid` wraps them into balanced rows of at most 12 equal pills (34 sections: 3 rows of 12; 21: 2 of 11), like a punch card. In the grid, length no longer follows reading time, because at that density it only made noise; the fold is smaller and a current-and-read pill moves its punch to the left end. The quiz question track and results meter speak the same language (filled + punched = correct, slashed = wrong). The quiz track is one row: a quiz of more than 20 questions shows it in equal blocks of up to 20 (the block holding the current question), and the counter carries the total. The results meter shows every answer in balanced rows of up to 20, with shorter ticks past 60 answers; the score numeral shrinks to fit the card when it runs to three digits.

### Buttons
Big and thumb-reachable (52px tall, 50px in the reader bar), Archivo 800 at 110% width.
- **Primary**: ink field with paper label on neutral pages; ink field with the chapter colour as label inside a chapter; in dark mode inside a chapter the field becomes the chapter colour with `--on-field` label. Hover mixes 14% paper into the field.
- **Ink** (on a sticker): `--on-ch` field, `--ch` label; focus ring switches to `--on-ch`.
- **Ghost**: transparent with a 1.5px ink outline; hover fills `--paper-2`.
- **Active**: `translateY(1px) scale(0.985)` on the snap curve. **Disabled** (`aria-disabled`): `--paper-2` field, `--mute` label.

### Chips
Builder choices: 48px tall, 12px radius, 1.5px `--rule-2` outline, Archivo 700 15px in `--soft`. Hover outlines in ink; on (`data-on`) fills `--ch` with ink outline and `--on-ch` label. Chapter chips carry a 34×30 mini sticker numeral that inverts when on. Timer chips go ink when on. Counts sit in a pill.

### Home Practice Link
Between the hero and the licence cards, an ink sticker that is one link to the practice page: "¿Solo querés practicar?" (30px) and a one-line description on the left, an ink "Ir a la práctica →" button on the right; stacked on phones. It carries no count tiles, so it stays short (about 145px on desktop, 216px on a phone); the count is chosen in the builder.

### Count Tiles
One-tap quiz starts on a sticker (Capítulos simulacro panel, chapter-end panel): "¿Cuántas preguntas?", then one 14px-radius tile per count with a 1.5px `--on-ch` outline, the count as a 34px wide numeral and "preguntas" (or "todas" on the last tile, which shows the full count). Hover inverts the tile like an ink button. Below, "Otra cantidad": an outlined number field and a small ink "Empezar" button, a GET form that builds the same link. When the sticker is narrower than 420px (a container query) the tiles become two columns of wide tiles, number and word on one line. The practice builder has the same choice as a Cantidad chip row (counts lead with a 22px numeral; "Otra" is a chip holding a number field).

### Read Chip and Summary Switch
The read chip (44px pill, 1.5px ink outline) toggles a section read: its 26px punch fills and a hole scales in. The Resumen switch is a 48×28 outlined track whose knob snaps 20px and whose track fills `--ch` when on. Resumen redacts non-essential runs in ink, erases them, then lets the essential lines close up as plain body text (every block moves at once on one curve, so text never passes over text; turning it off runs the same steps backwards: the lines open up, the returning text comes back as ink boxes, then as text): no highlight, because a band behind the text made it harder to read.

### Quiz Option
60px rows, 12px radius, 1.5px ink outline, a 34px outlined key (1–4). Correct: `--ok-bg` with a 2px `--ok` outline and an `--ok-field` key; wrong: `--bad-bg`, 2px `--bad`, `--bad-field` key; the rest dim to 45%. The verdict panel (16px radius, 2px state outline) draws its check or cross in CSS and ends with the Fuente link: a citation, not a button (Archivo 700 16px ink with a 3px chapter-colour underline, "Leer en el manual: Capítulo NN · Sección" and a new-tab mark), opening the section in a new tab so a stray tap never leaves the quiz. "Siguiente pregunta" is the only button after answering, 28px below the panel.

### Review List
The run review (results screen and `/practica/revision`) is a ruled list of native disclosures. Shut, a row shows the mark (Correcta, Fallada, Sin tiempo: filled or slashed 14px circle), the question and the right answer in `--soft`, and a chevron that turns over on the snap curve when open. Open, it shows the options as they were shown, as static quiz options (50px, 28px key): correct in `--ok-bg` with "Correcta", the wrong pick in `--bad-bg` with a slashed key and "Tu respuesta"; then the explanation (17px) and the Fuente citation link. A segmented filter (Todas / Falladas, outlined, ink when pressed, count pill) sits by the "Repaso" heading when the run has both kinds of answer. Deleting asks inline (a `--bad` outlined "Sí, borrar" beside the question), never in a modal.

### History
`/practica/historial`: an ink sticker link to practise the failed questions (the home practice link's pattern), a ruled row of three bank counts (Respondidas, Falladas, Sin responder) in 30px wide black numerals, then runs grouped by day ("Hoy", "Ayer", a date) as ruled-list rows: a 40×34 mini sticker with the chapter numeral (an ink "Mix" tile for mixed sets), the run name in Archivo 800, time and size in `--mute`, the score right-aligned (`--ok` from 80%, `--bad` under 60%) with the percentage below. The practice page repeats the last four rows under "Tus últimas prácticas".

### Advanced Options
The builder's "Opciones avanzadas" is a disclosure ruled like a field label (20px heading, chevron right; the active filter rides in an ink pill while shut). Inside, four timer-chip-style choices with a count pill (Todas, Sin responder, Falladas, Sin acertar) in a 2-column grid (one column on phones).

### Navigation
Sticky 60px header with a 1.5px ink bottom rule and blurred translucent paper, holding a "you are here" trail and one Menú button; there are no back links above page titles. The trail starts with the wordmark (a 24px chapter-colour sticker mark with Archivo 800 at 112%; mark only on phones once there is a trail), then steps split by slanted 1.5px cuts: earlier steps are Archivo 700 15px `--soft` links with a quiet underline, the current page is ink 800. A chapter step is a chip in its chapter colour with the number in a dark box. The Menú pill (40px, 1.5px ink outline; its two bars cross into a close mark) opens a native popover that works as a small study hub: a keep-reading sticker in the next unfinished chapter's colour (50px numeral, title, "Seguir · sección N de M"), then two 14px-radius outlined tiles (Capítulos with one 12px punch per chapter: open ring, half-filled when started, punched when read, dashed when announced; Práctica with the last score in a 30px wide numeral), an "Acerca de" row, and a row of three compact labelled switches (Oscuro, Animación, Sonido). The current page carries the punch mark. On phones the panel is a full-width sheet 8px from each edge. On phones the header scrolls away. A 5px reading-progress strip of one band per chapter fills each band in its chapter colour.

### Sound
Every button, switch and button-like link plays a recorded press and release click (`hi75-soft` from button-sounds, volume 0.4, ±5% pitch, self-hosted). Sound is on by default and the menu's switch turns it off. Quiz answers keep their short right/wrong tones.


### Chapter Tile and Windshield
Mini stickers (96×84, 16px radius) carrying the chapter numeral; a read chapter gets a punched hole. The home track card shows the windshield: eight tiles in chapter order (4:5, 10px radius) that tilt on hover; upcoming chapters are dashed outlines with a small chapter-colour tab.

## Do's and Don'ts

### Do:
- **Do** set `data-ch="NN"` on the nearest container and use `--ch`, `--on-ch` and `--ch-text`; never write a chapter hex in a component.
- **Do** pair every chapter colour with its numeral.
- **Do** show state as a mark: punched hole for read, folded corner for current, slashes for wrong, ink outline for selected.
- **Do** use Archivo wide and heavy (`font-stretch` 106–125%, weight 700–900) for numbers, headings, buttons and labels, and Atkinson Hyperlegible Next for prose at 18–19px with 1.65–1.7 line-height.
- **Do** outline in ink at 1.5px (`--line`) and use 1px `--rule` hairlines between rows.
- **Do** animate landings with `--snap` (cubic-bezier(0.34, 1.45, 0.5, 1), one overshoot) and fades or fills with `--out` (cubic-bezier(0.16, 1, 0.3, 1)), and honour both `prefers-reduced-motion` and `[data-motion='off']`.
- **Do** keep primary actions at least 50px tall and reachable at the bottom of the phone screen.

### Don't:
- **Don't** put a second chapter colour on a chapter screen at rest.
- **Don't** use drop shadows or lifted cards; this world is flat.
- **Don't** put small uppercase kickers or eyebrows above headings; uppercase tracking belongs only to sticker microprint.
- **Don't** return to the discarded look: white page with one green accent, serif headings, monospace labels, soft rounded cards.
- **Don't** use `--faint` for text, or the field colour as text on white paper (use the deep variant).
- **Don't** reproduce official marks, coats of arms, or INS or COSEVI wording on stickers or microprint.
