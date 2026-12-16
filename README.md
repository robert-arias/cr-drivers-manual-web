# Manual de Conducción

A free, source-available study guide for the **Costa Rica driving-theory exam**
(examen teórico de conducir). It turns the official material and the *Ley de
Tránsito 9078* into short, readable chapters with practice questions — no
account, no ads, no cost.

> **Not an official site.** This is an independent study project with no
> affiliation to the MOPT, COSEVI, or any state entity. The exam, requirements,
> and appointments are always handled through official channels.

---

## What it does

- **Chapters** — the manual, broken into short sections you read one screen at a
  time, with a progress indicator per chapter.
- **Resumen (summary) mode** — collapses a section down to just its essential
  sentences for a fast pre-exam review.
- **Practice & mock exam** — build a custom quiz (pick chapters, difficulty, and
  an optional timer), or take a mixed exam across everything. Each question
  gives instant feedback, an explanation, and a **link to the exact section** of
  the manual it comes from.
- **Your progress is saved locally** — sections read and quiz scores live in your
  browser only. No account, nothing sent anywhere.
- **Light & dark themes**, reduced-motion and sound toggles.

Content is currently the **automóvil (car, licence B1)** track, chapters 1–3,
with more on the way. A motorcycle track is planned.

## Tech stack

[Astro](https://astro.build) (static site generation) + **React islands** for
the interactive parts, with chapters authored in **MDX**. Plain CSS, themed
through custom properties. See [`docs/architecture.md`](docs/architecture.md)
for the full picture.

## Getting started

**Prerequisites:** [Node.js](https://nodejs.org) — the version is pinned in
[`.nvmrc`](.nvmrc) (run `nvm use` to match it). npm comes with Node.

The manual's chapters and questions are not committed here: they come from the
[cr-drivers-manual-content](https://github.com/robert-arias/cr-drivers-manual-content)
repository, which must be cloned **next to** this one.

```bash
git clone https://github.com/robert-arias/cr-drivers-manual-content.git
git clone https://github.com/robert-arias/cr-drivers-manual-web.git
cd cr-drivers-manual-web
nvm use            # optional: switch to the pinned Node version
npm install        # also imports the content from ../cr-drivers-manual-content
npm run dev        # re-imports, then http://localhost:4321
```

`npm install`, `npm run dev` and `npm run build` import the content into the
git-ignored `src/content/chapters/` and `src/content/questions/` folders.
Without the content checkout they skip the import with a warning, and the site
has no chapters. Run `npm run content:import` after changing the content while the dev
server is running, or set `CONTENT_DIR` to use a checkout somewhere else.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run content:import` | Import chapters and questions from `../cr-drivers-manual-content` |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build the static site to `./dist` |
| `npm run preview` | Serve the production build locally |
| `npm run check` | Type-check `.astro` / `.ts` / `.tsx` |

The build output in `dist/` is fully static — host it on any static host. No
server or database. CI (`.github/workflows/ci.yml`) checks out the content repository,
imports it, validates, tests and builds, and deploys `main` to GitHub Pages; the
settings it needs are listed at the top of that file.

## Contributing

Corrections, new questions, new chapters, and translations are all welcome.

The most common contribution is **content**. A chapter is two files that share a
slug: the prose (`src/content/chapters/<slug>.mdx`) and its questions
(`src/content/questions/<slug>.json`). The full step-by-step is in
[`docs/content-authoring.md`](docs/content-authoring.md) — you don't need to
touch any of the app code to add a chapter.

Before opening a PR, please run `npm run check` and `npm run build` to make sure
everything still compiles.

By contributing, you agree that your contributions are licensed under the same
license as this project (see below).

## Documentation

| Doc | For |
| --- | --- |
| [`docs/architecture.md`](docs/architecture.md) | How the app is built and why — rendering model, structure, data flow |
| [`docs/content-authoring.md`](docs/content-authoring.md) | Writing chapters and questions (no code needed) |
| [`docs/theming.md`](docs/theming.md) | Changing colours and fonts |

## Privacy

There is no backend and no analytics. Reading progress and quiz scores are kept
in your browser's `localStorage` and never leave your device. Clearing site data
resets your progress.

## License

The code in this repository is **source-available** under the
[Functional Source License (FSL-1.1-ALv2)](LICENSE). In short:

- ✅ You may use, copy, modify, and self-host it for any purpose **except** a
  commercial product or service that competes with this project.
- ✅ Internal use, non-commercial education, and non-commercial research are
  explicitly permitted.
- ⏳ Each release automatically becomes **Apache-2.0** (fully open source) two
  years after it is published.

See [`LICENSE`](LICENSE) for the exact terms.

> **Paid features.** Any commercial/paid functionality is developed separately
> and is **not** covered by this license — it lives outside this repository and
> is not published under FSL. This repo contains the free version only.
