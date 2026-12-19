# Portfolio

Jithin A's personal portfolio site presenting biography, experience, projects, and interactive terminal-themed UI features.

## Language

**Intro Gate**:
The full-screen opening choice, shown on every page load, that asks the visitor to pick a mode before the portfolio story begins. It is an overlay on the portfolio, not a page of its own.
_Avoid_: Page, Landing Page, Splash Screen, Mode Picker, Pill Dialog

**Simple Mode**:
The portfolio experience chosen with the Blue Pill: the whole story is present immediately, without the Typing Animation, the Refactor Diff, the Footer Bar, or the Keyboard Layer. It is HR-friendly: the Small Bio and Projects come first in priority, and the active Theme is unchanged.
_Avoid_: Blue Pill Mode, Basic Mode, Lite Mode, Static Mode

**Rabbit Hole Mode**:
The portfolio experience chosen with the Red Pill: the story unfolds with the Typing Animation, includes the Refactor Diff, and enables the Footer Bar and Keyboard Layer. Offered only to Desktop Capable devices.
_Avoid_: Red Pill Mode, Full Mode, Advanced Mode, Vim Mode

**Blue Pill**:
The Intro Gate button that selects Simple Mode. Available on every device.
_Avoid_: Simple Mode Button, Basic Choice

**Red Pill**:
The Intro Gate button that selects Rabbit Hole Mode. Shown but inert on touch devices, labelled “Desktop only.”
_Avoid_: Full Mode Button, Advanced Choice

**HR Reader**:
A recruiter scanning quickly who must find Jithin A's role, Small Bio, Projects, and contact links within the first screen or first scroll of Simple Mode, without interacting.
_Avoid_: HR, Recruiter Mode, Hiring Manager

**Small Bio**:
The short, professional bio presented at the start of Simple Mode, distinct from the comic self-deprecating introduction and the notes in the Biodata Dialog.
_Avoid_: Bio Modal, About Section, Full Bio

**Projects Section**:
The unified, early presentation of all projects in Simple Mode, combining the work shown in the story with the projects in the Project Terminal.
_Avoid_: Other Projects, Project List, Portfolio Showcase

**Desktop Capable**:
A device with a mouse or trackpad that can hover and target precisely, making the Red Pill available.
_Avoid_: Desktop Browser, Non-Mobile, Mouse Device

**Biodata Dialog**:
The modal dialog opened from the brand icon in the navigation bar, showing Jithin A's portrait alongside his personal contact links (email, Instagram, GitHub) and bio notes.
_Avoid_: About Dialog, Bio Modal, Profile Popup, Photo Overlay

**Buy Me Anything Section**:
The part of the Biodata Dialog that shows Jithin A's UPI QR code and invites a visitor to mail a payment screenshot with a gift request.
_Avoid_: Tip Jar, Donation Section, Support Box

**Theme**:
The active background and foreground color pair applied across the portfolio.
_Avoid_: Color Scheme, Skin, Mode

**Preset Theme**:
A named, curated Theme selectable as a swatch in the Settings Dialog.
_Avoid_: Built-in Theme, Swatch Theme, Default Palette

**Custom Colors**:
A user-chosen background and foreground color pair configured via the color pickers rather than a Preset Theme.
_Avoid_: Custom Theme, Manual Colors

**Settings Dialog**:
The modal dialog where a user selects a Preset Theme or configures Custom Colors.
_Avoid_: Settings Modal, Theme Picker, Preferences

**Footer Bar**:
The persistent bar at the bottom of the viewport that shows keyboard hints when idle and becomes the Command Line while it is open. Tapping the idle bar opens the Help Dialog.
_Avoid_: Status Bar, Vim Statusline

**Help Dialog**:
The modal opened with `h` or `?` that lists the portfolio's keyboard commands and exposes clickable actions for typing and theme settings.
_Avoid_: Help Modal, Cheatsheet, Keymap Overlay

**Command Line**:
The single-line input row inside the Footer Bar, used for `:` commands and `/` searches.
_Avoid_: Prompt Bar, Terminal Input, Search Box

**Candidate Strip**:
The row of completion suggestions shown directly above the Footer Bar while tab-completing.
_Avoid_: Autocomplete Menu, Suggestion Bar, Wildmenu

**Search Match**:
A text occurrence in the rendered main content found by a Command Line search and navigated with `n` and `N`.
_Avoid_: Search Result, Hit, Finder Result

**Typing Animation**:
The character-by-character reveal of portfolio text, controlled globally by the `:set typing` command and remembered across reloads.
_Avoid_: Typewriter Effect, Typing Mode, Animation Setting

**Keyboard Layer**:
The global set of vim-style keys that operate the portfolio — dialogs, the Command Line, search, and scrolling — rather than typing into the page.
_Avoid_: Vim Mode, Keybindings, Shortcut Layer, Hotkey Layer

**Reserved Key**:
A key owned by the keyboard layer, such as `h`, `/`, or `j`, which never counts as continuing the typing story.
_Avoid_: Shortcut Key, Hotkey, Global Key

**Refactor Diff**:
The GitHub-style code comparison block in Step 4 showing changes between the original AI-generated baseline and the refactored codebase.
_Avoid_: Code Diff, Diff Viewer, Git Diff

**Change Annotation**:
A developer-comment-style explanation attached to a logical change group in a Refactor Diff explaining why the change was made.
_Avoid_: Hover Tooltip, Diff Comment, Change Note

**Project Terminal**:
In Rabbit Hole Mode, the compact project list after the closing thesis that shows the other projects with their one-line descriptions and `code` / `demo` links.
_Avoid_: Projects Section, Project List, Projects Card, Terminal Box

**Project Entry**:
One project line inside the Project Terminal, showing the project name, description, and links.
_Avoid_: Project Item, Project Row, Project Card

**Writing Section**:
The final section of the portfolio that links to Jithin A's Blog Posts and TIL collection.
_Avoid_: Blog Section, TIL Section, Articles Section

**Blog Post**:
A long-form piece of writing linked from the Writing Section and published on its own page.
_Avoid_: Article, Entry, Post

**Blog Index**:
The page listing every Blog Post with its title, date, reading time, tag, and excerpt.
_Avoid_: Blog Listing, Blog Archive, Blog Home

**TIL**:
The external collection of short “Today I Learned” notes linked from the Writing Section.
_Avoid_: Notes, Snippets, Today I Learned Section

