# Jithin A — Portfolio

A terminal-aesthetic, typewriter-driven portfolio built with vanilla HTML, CSS, and JavaScript. No build step. No framework.

## Running locally

Open `index.html` directly in a browser, or serve from the project root:

```bash
npx serve .
```

## Folder guide

```
portfolioRevamp/
├── index.html          # Entry point
├── style.css           # All styles (section-commented)
├── main.js             # Startup orchestration
├── vite.config.js      # Multi-page build: portfolio + blog
├── blog/               # Blog Index and Blog Posts (standalone reading pages)
├── utils/
│   ├── biodata.js          # Biodata dialog (brand icon, Buy me anything QR)
│   ├── commandLine.js      # Command line, autocomplete, searches
│   ├── domGenerator.js     # DOM helper utilities
│   ├── helpMenu.js         # Help dialog (h / ?)
│   ├── introGate.js        # Intro Gate: Simple Mode / Rabbit Hole Mode
│   ├── keymap.js           # Global vim-style keyboard layer
│   ├── projectTerminal.js  # Project Terminal listing other projects
│   ├── settingsManager.js  # Theme settings dialog + persistence
│   ├── typeAsync.js        # Typewriter animation helpers
│   └── writingSection.js   # Writing Section (Blog Posts + TIL)
├── data/
│   ├── projects.json       # Project entries
│   ├── experience.json     # Work history
│   ├── skills.json         # Skills list
│   └── writing.json        # Blog Post metadata + TIL link
└── assets/
    ├── images/             # Screenshots, blog diagrams, og-image, etc.
    ├── icons/              # favicon, apple-touch-icon
    └── resume.pdf          # Downloadable CV (optional)
```

## Packages

- [`@jithinaji/typeit`](https://github.com/jithinaji/typeit) — custom typewriter engine
