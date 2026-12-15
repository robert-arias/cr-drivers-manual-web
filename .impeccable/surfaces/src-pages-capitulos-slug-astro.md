---
version: 1
slug: "src-pages-capitulos-slug-astro"
primary_target: "src/pages/capitulos/[slug].astro"
related_targets: ["src/pages/index.astro","src/pages/capitulos/index.astro","src/pages/practica/index.astro","src/pages/practica/examen.astro","src/pages/acerca.astro"]
---

# Surface brief: Manual de Conducción (whole site, led by the chapter reader)

Scope: full-site visual replacement. Lead surface is the chapter reader (`/capitulos/<slug>`); home, chapter index, práctica builder, quiz, results and acerca inherit the same world.
Mode: Read (reader, index, acerca), Operate (práctica builder, quiz), light Persuade (home).
Audience and job: see PRODUCT.md. First-time B1 candidates, 18–25, on phones, short sessions.
Constraints: every current feature kept (sections paged one per screen, Resumen redact/erase/drop, mark section/chapter read, outline, overview, chapter-end quiz panel, practice builder chips/difficulty/timers, quiz keys 1–4 + Enter, Fuente resume flow, results review, light/dark, motion and sound toggles, confetti + correct shimmer). Voseo copy. Works without JS. No official marks, coats of arms, INS/COSEVI wording.

## Direction contract

THESIS: Each chapter is issued its own colour, the way every year's marchamo is issued its own colour on the windshield; the reader always knows which chapter they are in by colour plus a huge numeral. Refuses the category default of a white study app with one green accent and rounded cards.

OWN-WORLD: White paper (dark: near-black) and ink #111, plus eight saturated chapter colours (red-orange, blue, yellow, green, fuchsia, teal, violet, orange), two inks per chapter screen: its colour and ink, nothing else. Die-cut sticker fields with generous radius and an inset microprint border line carrying repeated running text; giant wide-black numerals; sections drawn as a punched track whose segment lengths are real reading time; read = punched hole, current = folded corner. Archivo (wide, black) for numerals and headings, Atkinson Hyperlegible Next for reading and UI.

STORY: The reader lands in a chapter, sees its colour, number and section track at once, reads one calm white section, flips Resumen to fold the chapter to its essentials, marks the section read (the track punches), and steps forward with one big thumb-reach button; at the end they practise that chapter and every answer links back to its section.

FIRST VIEWPORT: Phone 390 wide: slim top bar (wordmark with chapter-colour chip, menu); full-width sticker masthead in chapter colour with 03 numeral at ~128px, section/question counts right-aligned, chapter title, punched section track; then the white reading column with position (1 de 4), H2 and body at 17–18px; sticky bottom bar with Resumen switch and Siguiente button (ink with chapter-colour label). Desktop: sticker masthead over the article column, outline rail at left with punched items.

FORM: grounded direction 6 of 7 (Marchamo and RTV windshield stickers), seed:06741be569809efa. Raises: two inks per chapter (noir one-sheet); exact-length section track (labanotation); Resumen folds the whole section as one linked move (miura); colour never alone, always with numeral (cyclorama); paging snaps one section with one overshoot (depot blind); state as mark not hue, punched/folded corner (cutting bench).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions
- Real marchamo colours per year are not reproduced; the eight hues are our own.
