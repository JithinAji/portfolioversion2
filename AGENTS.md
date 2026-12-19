# AGENTS.md — Portfolio

Jithin A's terminal-aesthetic, typewriter-driven portfolio. Vanilla HTML/CSS/JS, built as a Vite multi-page site. This file is orientation, invariants, workflow, and verification — pointers instead of copies, so every fact lives in one place.

## Start here

- **Before naming any domain concept**, read [`GLOSSARY.md`](./GLOSSARY.md). It is canonical: use its terms verbatim (*Intro Gate*, *Simple Mode*, *Rabbit Hole Mode*, *HR Reader*, *Keyboard Layer*, *Reserved Key*, …) and honour its _Avoid_ synonyms. This file never redefines them.
- **Before touching an area with a recorded decision**, read its ADR in [`docs/adr/`](./docs/adr/): 0001 Biodata Dialog, 0002 Keyboard Layer, 0003 Intro Gate modes, 0004 standalone Blog Pages, 0005 Intro Gate matrix presentation, 0006 Vite revamp, 0007 HR-friendly Simple Mode.
- **`README.md` is stale where it conflicts with the code.** It claims "no build step" and its folder guide predates `themes.json`, `refactorDiff.json`, and several `utils/`. Where README disagrees with `package.json`, `vite.config.js`, or the source, the source wins.
- **`notes.md` is the author's dated decision journal.** Read it for the story behind a step; cite its dates (see Workflow). Append or leave alone — never rewrite its history.

## Invariants

Every change preserves these; a change that would break one is a decision to surface first, not implement silently.

- **The Intro Gate resolves first.** No navbar, content, Footer Bar, or Keyboard Layer exists until the visitor picks a mode (`main.js` startup). The mode choice is an overlay on the portfolio, not a page.
- **Simple Mode is for the HR Reader.** Role, contact links, Small Bio, and the unified Projects Section come first — findable within the first screen or first scroll, with no interaction (ADR 0007). Simple Mode has no Typing Animation gating, no Refactor Diff, no Footer Bar, no Keyboard Layer, and leaves the active Theme unchanged. The story follows below, displaced but unchanged.
- **Rabbit Hole Mode is Desktop Capable only.** Blue Pill works everywhere; Red Pill is shown but inert on touch devices, labelled "Desktop only."
- **The Help Dialog stays honest.** It is the only place Keyboard Layer keys are documented. Done means: *every* Reserved Key added, removed, or retargeted is accounted for in `utils/helpMenu.js` in the same change — including clickable actions for typing and theme settings.
- **Blog Pages are standalone static documents** (ADR 0004). They share the site's look, never its story: no imports from `main.js` or the portfolio modules into `blog/`.
- **A new page is also a Vite input.** Adding a Blog Post (or page) means both the HTML file *and* an entry in `vite.config.js` `rollupOptions.input`, or the build silently omits it.
- **Copy is the author's voice.** The story in `main.js` is deliberately comic and self-deprecating; the Small Bio is professional. Change wording only when explicitly asked; flag any tone change as a decision.
- **Accessibility is load-bearing.** New interactive elements carry aria-labels; motion respects `prefers-reduced-motion` (see existing `scrollIntoView` handling in `main.js`).
- **DOM goes through `domGenerator`, text through `textContent`.** String content uses `textContent`, never `innerHTML` (security, correctness, parser cost — `notes.md` 2026-12-04). Reuse `domGenerator.createTag` rather than hand-rolling element creation; SVG goes through `createElementNS` as in `main.js`.

## Where things live

Patterns, not an inventory — `ls` the folder for the current list.

- `index.html` — entry point; loads `style.css`, the TypeIt importmap, and `main.js` as a module. Needs serving/Vite, not `file://`.
- `main.js` — startup orchestration (theme → Intro Gate → mode-gated navbar/Footer Bar/Keyboard Layer) and the typed story itself, step by step.
- `utils/` — one concern per file: `domGenerator` (DOM helpers), `typeAsync` (Typing Animation), `introGate`, `keymap` + `commandLine` (Keyboard Layer), `helpMenu`, `settingsManager` (Theme), `biodata`, `refactorDiff`, `projectTerminal`, `simpleModePriority`, `writingSection`, `brandIconData`.
- `style.css` — all styles, one file, organised by `/* ─── Section ─── */` banners. New styles join their matching section; a genuinely new concern gets a new bannered section.
- `data/*.json` — content, not code: projects, experience, skills, themes, Refactor Diff groups, writing metadata. List-shaped content belongs here; check for a matching data file before hard-coding.
- `blog/` — Blog Index and Blog Posts as standalone pages, plus `blog.js`.
- `assets/` — images, icons, downloadable resume.

## Workflow

- **Substantive or domain-touching change → grill-with-docs first.** Read the Glossary term and relevant ADR, check the request against the code, and surface contradictions before coding. Decisions are the user's — put each one to them with a recommendation; facts are yours to look up, never theirs to supply. Trivial fixes (typo, one-line CSS) skip the ceremony.
- **Terms resolve inline.** When a term is settled or sharpened, update `GLOSSARY.md` in the same change: one or two sentences, define what it *is*, list rejected synonyms under _Avoid_. Glossary holds language only — no implementation detail, no specs.
- **ADRs sparingly.** Write one in `docs/adr/` only when all three hold: hard to reverse, surprising without context, and the result of a real trade-off. Numbering is sequential (`NNNN-slug.md`): scan for the highest existing number and increment. A few sentences — context, decision, why — is the whole template.
- **Code conventions.** ESM modules with `"use strict"`. Comments explain *why*, and cite the ADR or `notes.md` date behind non-obvious choices, matching the existing style in `main.js` and `style.css`.
- **Git hygiene.** `dist/` is built output and gitignored — never commit it, and never hand-edit it.

## Verification

Done means **all** of these, every time — no tests exist, so this is the gate:

1. `npm run build` passes. (Scripts live in `package.json`; that is the only one this file names.)
2. Manual checklist, each item accounted for:
   - [ ] Intro Gate renders; Blue Pill reaches Simple Mode; Red Pill works on desktop and stays inert/"Desktop only" on touch.
   - [ ] Simple Mode: role, contact, Small Bio, and Projects Section visible immediately; no Typing Animation gate, Footer Bar, or Keyboard Layer; saved Theme applied.
   - [ ] Rabbit Hole Mode: story types and advances; Footer Bar hints present; `h`/`?` Help Dialog, `:`, `/`, `j`/`k` all behave — and the Help Dialog matches the actual keys.
   - [ ] Settings Dialog Preset Themes and Custom Colors apply; Biodata Dialog opens from the brand icon.
   - [ ] Blog Index and every Blog Post render as standalone pages; Writing Section links resolve.
   - [ ] Reduced-motion behaviour and aria-labels intact on anything touched.
3. If a checklist item can't be exercised in the current environment, say so in the handoff rather than silently assuming it.
