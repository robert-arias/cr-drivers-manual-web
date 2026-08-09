# Theming: colours & fonts

## Colours

Every colour in the app is a **CSS custom property** defined in one file:
[`src/styles/theme.css`](../src/styles/theme.css). Components reference tokens
(`var(--green)`, `var(--paper)`, …) and never hard-code a hex value, so a single
edit changes a colour everywhere, in both light and dark mode.

The file has two blocks that must define the **same set of tokens**:

- `:root` — light theme
- `[data-theme='dark']` — dark theme (the `<html data-theme>` attribute is set
  before first paint and toggled by the header control)

Each block is organised into labelled groups:

| Group | Tokens | Role |
| --- | --- | --- |
| **Brand** | `--green`, `--on-green`, `--on-green-dim` | The accent + the colour of text/icons on top of it |
| **Surfaces** | `--paper`, `--tint`, `--tint-hi`, `--tint-2`, `--select`, `--header` | Backgrounds |
| **Text** | `--ink`, `--body`, `--soft`, `--mute`, `--mute2`, `--faint` | Foreground, strongest → faintest |
| **Lines** | `--rule`, `--rule-soft`, `--rule-2` | Borders and hairlines |
| **State** | `--red`, `--red-bg`, `--sweep-*` | Error red + the celebratory sweep on correct answers |

### Re-theme in one step

The fastest change is the brand accent. In **both** blocks, edit:

```css
--green: #1f6b45;     /* accent: links, buttons, progress, "correct" */
--on-green: #ffffff;  /* text/icons placed on top of --green         */
```

For a full re-skin, retune the Surfaces and Text ramps too. Two things to keep
in mind:

1. Change the value in **both** `:root` and `[data-theme='dark']`. If you add a
   new token, add it to both.
2. Keep enough contrast between `--paper`/`--ink` and between `--green`/
   `--on-green` for legibility in each mode.

`color-scheme` is set per block (`light` / `dark`) so native form controls and
scrollbars match the theme.

## Fonts

Fonts are **self-hosted** with [Fontsource](https://fontsource.org) — the
`.woff2` files are bundled and fingerprinted at build time, so there's no
external request and no layout shift.

They're imported in [`src/layouts/BaseLayout.astro`](../src/layouts/BaseLayout.astro):

```ts
import '@fontsource-variable/source-serif-4/opsz.css';        // display / headings (variable, optical size)
import '@fontsource-variable/source-serif-4/opsz-italic.css'; // italic (pull quotes)
import '@fontsource/ibm-plex-sans/400.css';                   // body / UI
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';                   // mono labels / kickers
import '@fontsource/ibm-plex-mono/500.css';
```

The three roles are exposed as tokens under `:root` in
[`src/styles/global.css`](../src/styles/global.css):

```css
--font-serif: 'Source Serif 4 Variable', 'Source Serif 4', Georgia, serif;
--font-sans:  'IBM Plex Sans', system-ui, sans-serif;
--font-mono:  'IBM Plex Mono', ui-monospace, monospace;
```

`font-optical-sizing: auto` is set on `html` so the serif's optical-size axis
engages at large display sizes.

### Changing a font

1. `npm install` the Fontsource package(s) for the new family.
2. Swap the corresponding `import` lines in `BaseLayout.astro`.
3. Update the matching `--font-*` token in `global.css`. Note that Fontsource
   **variable** families carry a `Variable` suffix in their `font-family` name
   (e.g. `'Source Serif 4 Variable'`), while static families use the plain name
   (`'IBM Plex Sans'`). Check the package's `.css` for the exact name.

### Trimming size (optional)

Fontsource ships several unicode subsets (latin, latin-ext, greek, cyrillic,
vietnamese). All are bundled, but browsers only download the subset a visitor
actually needs. To bundle latin only, replace an import like
`@fontsource/ibm-plex-sans/400.css` with its subset-specific variant
(`@fontsource/ibm-plex-sans/latin-400.css`).
