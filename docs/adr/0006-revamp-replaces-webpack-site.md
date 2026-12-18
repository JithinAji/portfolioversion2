---
status: accepted
---

# Portfolio Revamp replaces the Webpack site in place

The **Portfolio Revamp** tree — Vite, vanilla JS, the **Intro Gate**, and standalone **Blog Post** pages — replaces the old Webpack/SCSS site inside this repository (`portfolioversion2`), keeping this repo's `.git`, `origin`, and history, as a single commit on top of `1299272`. The source was the `portfolioRevamp` working tree at its commit `5587a08` plus its uncommitted `notes.md` edit; editor junk, `node_modules/`, and the source's tracked `dist/` were excluded. This repo is now the only home of the portfolio: the Revamp's own `.git` was discarded, and V2-only files (`src/*.scss`, `webpack.config.js`, `app.js`, `blog.html`, `blogs/`) were deleted rather than salvaged, because Revamp's blog pages are deliberate rewrites (ADR 0004), not copies.

Deployment is the reason this needed recording. Pages previously served this branch's root source files directly, which the Revamp cannot survive: its `index.html` resolves `typeit` through an importmap into `node_modules/`, which is never deployed. The site is therefore built by GitHub Actions (`npm run build`) and deployed to Pages, with `base: "/portfolioversion2/"` in `vite.config.js` so absolute asset URLs resolve under the project subpath, and `dist/` gitignored instead of tracked as it was in the source repo.

Alternatives considered and rejected: keeping branch-root serving (breaks on the importmap immediately); committing the built `dist/` and serving it from the branch, e.g. via a `docs/` folder (generated output in git forever, still needs a Settings change); moving to a new host (changes the live URL for no benefit); adopting the Revamp's `.git` instead of this repo's (loses the existing remote and deploy identity). Rollback is a single `git revert` of the replacement commit, or `git reset --hard 1299272` before it is pushed.

Consequences: `vite.config.js` (base) and `.github/workflows/pages.yml` are deliberate deviations from the otherwise verbatim copy. The Pages source setting must be switched to "GitHub Actions" **before** the replacement commit is pushed — pushing first lets legacy branch-serving redeploy the new source tree, which 404s on the importmap until the workflow runs. Until that flip and push, the live site still serves the old Webpack portfolio.
