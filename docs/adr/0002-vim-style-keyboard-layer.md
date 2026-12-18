---
status: accepted
---

# Vim-style keyboard layer

The portfolio now has a global keyboard layer: `h` opens a Help Dialog, `:` opens the Command Line inside the Footer Bar, `/` searches the rendered page, and vim-style motions (`j`/`k`, `Ctrl+d`/`Ctrl+u`, `gg`/`G`) scroll. The layer is intentionally small. It is not a vim emulator; it borrows the commands that fit a read-only portfolio and prunes the rest.

The typing story used to treat every keypress and click as "continue". That made a global keymap impossible without reserving keys, because pressing `h` would both advance the story and open help. Reserved keys are now owned by the keyboard layer and never continue the story, and clicks inside the Command Line or any dialog are ignored by the continue prompt. The same rule applies while an input is focused.

The Command Line is a single row inside the Footer Bar: the bar shows keyboard hints when idle and swaps to the prompt when open. `Tab` opens it when closed, completes the current token when open, and cycles candidates with repeated presses; the Candidate Strip appears as a separate row directly above the Footer Bar, and only once completion starts, like vim's wildmenu. Commands are deliberately few: `:set typing`, `:set theme`, `:q`, `:help`, and `:noh`. The typing preference persists in `localStorage` because re-watching the full animation after every reload is worse than the surprise of a preference that outlives the session.

Search operates on what is already rendered in the main content, not on text that has not been typed yet. Matches are case-insensitive and wrap; the committed query stays available to `n`/`N` after the Command Line closes. The browser's CSS Custom Highlight API draws highlights when it is available, and search still scrolls without highlights when it is not.

Alternatives considered and rejected: a full vim emulator (surface without value), per-feature keyboard listeners (conflicting handlers and two truth sources for what a key means), and a help-only cheat sheet (a help menu that documents dead keys is worse than no help menu). The Help Dialog is the single place where the layer is documented, so adding a command means updating the dialog in the same change.

Consequences: every new input must be exempt from the global handler, the reserved-key list is a compatibility surface, and the keymap is hard to remove once visitors learn it. That trade-off is why this decision is recorded.
