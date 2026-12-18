---
status: accepted
---

# Blog pages are standalone static documents

The **Blog Index** and each **Blog Post** are plain HTML documents under `blog/`, styled by the portfolio's shared `style.css` and a small `blog.js` that restores the saved Theme and draws the brand icon. They do not run the Intro Gate, story renderer, Footer Bar, or Keyboard Layer. The **Writing Section** in the portfolio links directly to the Blog Posts, while **TIL** remains an external GitHub link. This keeps reading pages fast and readable, avoids making the blog depend on the portfolio's startup and typing machinery, and keeps one stylesheet so the blog still looks like the portfolio.

Alternatives considered and rejected: rendering posts inside `main.js` (couples article content to the Intro Gate and Typing Animation); copying the old portfolio's card layout and separate stylesheet (two visual systems to maintain); moving the posts to the old site (splits the writing away from the current portfolio). Consequences: Blog pages do not get the Command Line, search, or Settings Dialog; the saved Theme is restored by a tiny inline head script before paint; and `vite.config.js` must list the blog HTML entries so `npm run build` keeps them in `dist`.
