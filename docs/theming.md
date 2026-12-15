# Theming: colours & fonts

## Colours

The look is **"marchamo colours"**: white paper, ink, and one saturated colour
per chapter, the way each year's marchamo sticker gets its own colour. Every
chapter screen uses exactly two inks: its colour and ink.

Every colour is a **CSS custom property** defined in one file:
[`src/styles/theme.css`](../src/styles/theme.css). Components reference tokens
and never hard-code a hex value.

| Group | Tokens | Role |
| --- | --- | --- |
| **Chapter colours** | `--ch-01` … `--ch-08`, `--ch-01-deep` … `--ch-08-deep` | One field colour per chapter, plus a darker variant that is safe as text on white |
| **On a field** | `--on-field` | Text placed on any chapter colour (always dark) |
| **Surfaces** | `--paper`, `--paper-2`, `--select`, `--header` | Backgrounds |
| **Text** | `--ink`, `--on-ink`, `--body`, `--soft`, `--mute`, `--faint` | Foreground, strongest → faintest (`--faint` is decorative only) |
| **Lines** | `--rule`, `--rule-2`, `--line` | Hairlines, control outlines, the ink outline of stickers |
| **State** | `--ok`, `--ok-field`, `--ok-bg`, `--bad`, `--bad-field`, `--bad-bg` | Correct / incorrect |

### Chapter context

Any element with `data-ch="NN"` (the chapter number) switches three tokens for
everything inside it:

- `--ch`: the chapter's field colour (stickers, punched tracks, buttons)
- `--on-ch`: text on that field
- `--ch-text`: the chapter colour when used as text on paper

Outside a chapter they fall back to ink, so neutral pages stay two-ink as well.
The chapter page gets it from `BaseLayout` (`chapter` prop); the quiz sets it on
`<main>` from the current question's chapter.

### Changing a chapter colour

Edit `--ch-NN` and `--ch-NN-deep` in the light `:root` block. Keep ink text on
the field at 4.5:1 or better, and the deep variant at 4.5:1 or better on white.
In dark mode the deep variants point back at the fields, which are light enough
to read as text on the dark paper.

The light (`:root`) and dark (`[data-theme='dark']`) blocks must define the
same surface/text/line/state tokens. `color-scheme` is set per block so native
controls and scrollbars match.

## Fonts

Fonts are **self-hosted** with [Fontsource](https://fontsource.org) — the
`.woff2` files are bundled and fingerprinted at build time, so there's no
external request and no layout shift.

They're imported in [`src/layouts/BaseLayout.astro`](../src/layouts/BaseLayout.astro):

```ts
import '@fontsource-variable/archivo/wdth.css'; // numerals and headings (width + weight axes)
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'; // reading and UI
```

The two roles are exposed as tokens under `:root` in
[`src/styles/global.css`](../src/styles/global.css):

```css
--font-display: 'Archivo Variable', 'Archivo', 'Arial Narrow', sans-serif;
--font-text: 'Atkinson Hyperlegible Next Variable', 'Atkinson Hyperlegible Next', system-ui, sans-serif;
```

Archivo is used wide (`font-stretch` 106–125%) and heavy for chapter numerals
and headings. Atkinson Hyperlegible Next was designed for legibility, which
matters for long reading on a phone.

### Changing a font

1. `npm install` the Fontsource package(s) for the new family.
2. Swap the corresponding `import` lines in `BaseLayout.astro`.
3. Update the matching `--font-*` token in `global.css`. Note that Fontsource
   **variable** families carry a `Variable` suffix in their `font-family` name
   (e.g. `'Archivo Variable'`), while static families use the plain name. Check
   the package's `.css` for the exact name.

### Trimming size (optional)

Fontsource ships several unicode subsets (latin, latin-ext, greek, cyrillic,
vietnamese). All are bundled, but browsers only download the subset a visitor
actually needs. To bundle latin only, replace an import like
`@fontsource-variable/archivo/wdth.css` with its subset-specific variant
(`@fontsource-variable/archivo/latin-wdth.css`, if the package ships one).
