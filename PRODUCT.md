# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

First-time candidates for the Costa Rica driving-theory exam (examen teórico), licence **B1 (automóvil)**: mostly young adults, roughly 18–25. They study on their **phone, in short bursts**: on the bus, on a break, the night before the exam. The job is to understand the material well enough to pass the theory exam the first time, without paying for a course or creating an account.

## Product Purpose

Manual de Conducción turns the official preparation material and the *Ley de Tránsito 9078* into short, readable chapters with practice questions. It exists because the official material is hard to study from, and good prep should be free. Success means a candidate can read the manual, check themselves, and walk into the exam confident, at no cost and with no sign-up.

## Positioning

- **Free, no account, no ads.** Everything in this repo works offline from the browser with nothing sent anywhere.
- **Every practice question links to the exact section it comes from** (the «Fuente» link), so an answer can always be checked against the manual itself.
- **Resumen mode is the same chapter, reduced**, not a separate summary: non-essential text is struck and removed, and only the essential sentences remain.
- **Not official.** Independent study project with no affiliation to the MOPT, COSEVI, or any state entity. This must stay explicit wherever it matters.

## Operating Context

- Read one section per screen, on a phone, in short sessions; progress has to survive leaving and coming back.
- Typical flow: pick the track → read chapters (full, or Resumen for review) → mark sections read → practice with a custom quiz (chapters, difficulty, optional timer) or a mixed mock exam → follow «Fuente» back to the manual on a wrong answer.
- The exam appointment, requirements, and paperwork happen through official channels, outside this product.

## Capabilities and Constraints

- **Tracks:** Automóvil (B1) is live. Motocicleta (licence A) is announced as «Próximamente».
- **Chapters:** 1–3 written (`src/content/chapters/`); 4–8 announced as upcoming in `src/site/upcoming.ts` (señales horizontales y semáforos; normas de circulación y velocidad; licencias, documentos y multas; seguridad vial; primeros auxilios).
- **Practice:** per-chapter question banks (`src/content/questions/<slug>.json`) with difficulty 1–3, explanation (`why`), source section (`src`), and tags. Grading is client-side.
- **State:** reading progress, quiz scores, and preferences live in `localStorage` only. Clearing site data resets progress.
- **Preferences:** light/dark theme, reduced-motion toggle, sound toggle.
- **Static only:** Astro SSG with React islands; pages must work as plain HTML with JavaScript disabled, except the quiz itself. No server, no database.
- **Content pipeline:** chapter and question source of truth is the separate `cr-drivers-manual-content` repo, synced into this one. Content contributors edit Markdown/JSON, never app code.
- **Future, deliberately deferred:** a separate Rust backend for optional accounts and analytics (progress sync, weak topics), and paid add-ons developed outside this repo. Design should leave room for an optional sign-in and paid extras, but **must never gate or degrade the free study material**.
- **License:** FSL-1.1-ALv2 (source-available; each release becomes Apache-2.0 after two years).
- **Terminology:** *capítulo*, *sección*, *modo Resumen*, *Práctica*, *Examen de práctica*, *Fuente*, *Licencia B1 / A*, *Teórico · Costa Rica*.

## Brand Commitments

- **Name:** "Manual de Conducción" (short wordmark "Manual" on phones). Tagline line: "Teórico · Costa Rica".
- **Language:** Spanish (`lang="es"`), Costa Rican.
- **Voice:** **voseo throughout** ("Elegí", "Empezá", "Repasá", "si no te cierra"). Warm, local, peer-to-peer, plain. Existing usted phrasing (e.g. in the FAQ) is a known inconsistency to fix, not a pattern to follow.
- **Promises in copy:** sin cuentas, sin anuncios, sin costo. The non-official disclaimer stays.
- **Assets:** `public/favicon.svg`; wordmark component `src/components/Wordmark.astro`.

## Evidence on Hand

- Real chapter prose for chapters 1–3 and their question banks (`src/content/`).
- FAQ copy in `src/site/faqs.ts`.
- **No** testimonials, user counts, pass rates, reviews, or press. Do not invent any, and do not claim exam outcomes.

## Product Principles

1. **The manual is the product.** The text and questions are the durable value; the app around them is an enhancement, never a gate.
2. **Every claim is checkable.** Questions point back to their source section; nothing asserts what the manual does not say.
3. **Short sessions, saved progress.** Design for a phone, a few minutes at a time, picking up exactly where the reader left off.
4. **Free without asterisks.** No account, ads, or cost for the study material, now or after paid add-ons exist.
5. **Honest about what it is.** An independent study aid, clearly not an official channel.

## Accessibility & Inclusion

- Established in code: `lang="es"`, `prefers-reduced-motion` honoured plus an in-app motion toggle, sound off-switch, light/dark themes, pages that work without JavaScript, `eslint-plugin-jsx-a11y` in lint.
- Primary device is a phone, often on mobile data: small payloads and legible reading at phone sizes matter.
- Formal conformance target (e.g. WCAG 2.2 AA) is **not yet set**.
