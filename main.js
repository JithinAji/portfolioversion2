"use strict";

import { domGenerator } from "./utils/domGenerator.js";
import {
  typeAsync,
  typeSegments,
  waitUserContinue,
  setTypingEnabled,
} from "./utils/typeAsync.js";
import { showIntroGate } from "./utils/introGate.js";
import { openSettings, loadSavedTheme } from "./utils/settingsManager.js";
import { BRAND_ICON_PATH } from "./utils/brandIconData.js";
import { openBiodata } from "./utils/biodata.js";
import { renderRefactorDiff } from "./utils/refactorDiff.js";
import { renderProjectTerminal } from "./utils/projectTerminal.js";
import { renderSimpleModePriority } from "./utils/simpleModePriority.js";
import { renderWritingSection } from "./utils/writingSection.js";
import { openHelp } from "./utils/helpMenu.js";
import { installKeymap } from "./utils/keymap.js";

const body = document.getElementById("body");

async function renderPortfolio(container = body, options = {}) {
  const { simpleMode = false } = options;

  // Simple Mode renders the whole story immediately, so the continue prompts
  // would ask the visitor to advance a story that is already complete.
  const continueStory = async () => {
    if (!simpleMode) await waitUserContinue(container);
  };

  // Simple Mode (ADR 0007): role, contact, Small Bio, and the unified
  // Projects Section come first for an HR Reader; the story follows below,
  // displaced but unchanged. Rabbit Hole Mode keeps the story order.
  if (simpleMode) {
    renderSimpleModePriority(container);
  }

  // Content block 1
  const introParagraph = domGenerator.createTag("p", "");
  container.appendChild(introParagraph);
  await typeAsync(
    introParagraph,
    "Welcome to a front-end engineer's portfolio. You might be thinking: this guy's design skills, attention to detail, and patience to build something beautiful are questionable. How will he survive in the age of AI? Well, if he has survived this long without losing his job, his people skills must be exceptional — being a front-end developer and all. Honestly though, that's also not so great.",
    35,
    15
  );

  const whyMe = domGenerator.createTag("h2", "");
  container.appendChild(whyMe);
  await typeAsync(whyMe, "Why me?", 60, 20);

  // Prompt 2
  await continueStory();

  // Content block 2
  const p1 = domGenerator.createTag("p", "");
  container.appendChild(p1);
  await typeAsync(
    p1,
    "I know JavaScript, and I am dumb enough to try out interesting things with it.",
    40,
    15
  );

  const p2 = domGenerator.createTag("p", "");
  container.appendChild(p2);
  await typeAsync(
    p2,
    "Let's walk through how someone can turn a simple portfolio website into an unnecessarily complicated endeavour.",
    40,
    15
  );

  const step1 = domGenerator.createTag("h3", "");
  container.appendChild(step1);
  await typeAsync(step1, "Step 1: Think and write", 50, 20);

  // Prompt 3
  await continueStory();

  // Step 1 Content
  const step1Content = domGenerator.createTag("p", "");
  container.appendChild(step1Content);
  await typeAsync(
    step1Content,
    "Think, write, think again, and rewrite. The more you do it, the better you get. But don't overdo it to the point where nothing gets done. Along the way, take time to jot down ideas — writing gives you a clearer picture of what you are actually thinking. Most ideas will be bad, but some might be good. Plan before you act, refine the plan as you go, and revisit it once you're done.",
    35,
    15
  );

  // Step 2 Header
  const step2 = domGenerator.createTag("h3", "");
  container.appendChild(step2);
  await typeAsync(
    step2,
    "Step 2: Write a utility function for DOM manipulation",
    50,
    20
  );

  // Prompt 4
  await continueStory();

  // Step 2 Content
  const step2Content = domGenerator.createTag("p", "");
  container.appendChild(step2Content);
  await typeAsync(
    step2Content,
    "You could do this with plain HTML too. But I am here to learn JavaScript, so I built a utility called domGenerator.js to handle DOM manipulation. Dynamically generating HTML content is apparently a skill worth having.",
    35,
    15
  );

  // Step 3 Header
  const step3 = domGenerator.createTag("h3", "");
  container.appendChild(step3);
  await typeAsync(step3, "Step 3: Build a typing animation library", 50, 20);

  // Prompt 5
  await continueStory();

  // Step 3 Content
  const step3Content = domGenerator.createTag("p", "");
  container.appendChild(step3Content);
  await typeAsync(
    step3Content,
    "I needed a typing animation for the page. Why just create one when you can make a library with a few customization options? The more shit you make, the wiser you become.",
    35,
    15
  );

  const step3Links = domGenerator.createTag("p", "");
  container.appendChild(step3Links);
  await typeSegments(step3Links, [
    "Check out ",
    {
      text: "TypeIt on GitHub",
      href: "https://github.com/JithinAji/TypeIt",
    },
    " or try the ",
    {
      text: "live demo",
      href: "https://jithinaji.github.io/TypeIt/",
    },
    ".",
  ]);

  // Step 4 (notes.md, 2026-12-08): show the refactor/pruning of AI-generated code to
  // make the "human touch" explicit and prove the code was understood, not just generated.
  // The diff is rendered on-site so the changes and their reasons are transparent.
  const step4 = domGenerator.createTag("h3", "");
  container.appendChild(step4);
  await typeAsync(step4, "Step 4: Refactor the code", 50, 20);

  // Prompt 6
  await continueStory();

  // Step 4 Content
  const step4Content = domGenerator.createTag("p", "");
  container.appendChild(step4Content);
  await typeAsync(
    step4Content,
    "AI can generate code. Understanding it — and pruning what doesn't belong — is the human part.",
    35,
    15
  );

  if (simpleMode) {
    const diffNote = domGenerator.createTag("p", "", {
      className: "simple-mode-note",
    });
    container.appendChild(diffNote);
    await typeAsync(
      diffNote,
      "The code diff is part of the rabbit hole.",
      35,
      15
    );
  } else {
    const diff = renderRefactorDiff(container);
    const rect = diff.getBoundingClientRect();
    const viewHeight =
      window.innerHeight || document.documentElement.clientHeight;
    const visibleHeight = Math.max(
      0,
      Math.min(rect.bottom, viewHeight) - Math.max(rect.top, 0)
    );
    const isSufficientlyVisible =
      visibleHeight >= Math.min(rect.height, viewHeight) * 0.4;

    if (!isSufficientlyVisible) {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      diff.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
      });
    }
  }

  // Step 5: reflection on switching tools when AI tokens run out.
  const step5 = domGenerator.createTag("h3", "");
  container.appendChild(step5);
  await typeAsync(step5, "Step 5: The show must go on", 50, 20);

  // Prompt 7
  await continueStory();

  // Step 5 Content
  const step5Content = domGenerator.createTag("p", "");
  container.appendChild(step5Content);
  await typeAsync(
    step5Content,
    "I had Antigravity tokens from a Jio recharge. They run out often. I could have rested for three days waiting for the tokens to recharge. I chose to go with OpenCode in VS Code instead. Adaptability with trust issues is how I describe me.",
    35,
    15
  );

  // Step 6 (notes.md, 2026-12-11): the vim-style keyboard layer. This is the
  // "connect the dots" step: the earlier steps each add a piece of tooling, and
  // this one ties the whole thing to the terminal aesthetic the site borrows.
  const step6 = domGenerator.createTag("h3", "");
  container.appendChild(step6);
  await typeAsync(step6, "Step 6: Connect the dots", 50, 20);

  // Prompt 8
  await continueStory();

  // Step 6 Content
  const step6Content = domGenerator.createTag("p", "");
  container.appendChild(step6Content);
  await typeAsync(
    step6Content,
    "I have been awed by the terminal life. It makes you look cool, and it definitely makes you look smarter than you are. I recently started using the vim text editor more and more, so I decided to give this portfolio vim-style keybindings.",
    35,
    15
  );

  const step6Keys = domGenerator.createTag("p", "");
  container.appendChild(step6Keys);
  await typeAsync(
    step6Keys,
    "Press h to open the help menu and see what the keyboard can do. : opens the command line, / searches the page, and j/k scroll. The help menu is the only place these keys are documented, so it has to stay honest.",
    35,
    15
  );

  // Step 7 (notes.md, 2026-12-19): ship it to show it off, but don't leave
  // it there. Coming back often to work on it is how it improves — the loop
  // Step 1 started with "revisit it once you're done", and it has no finish line.
  const step7 = domGenerator.createTag("h3", "");
  container.appendChild(step7);
  await typeAsync(step7, "Step 7: Ship it, don't leave it", 50, 20);

  // Prompt 9
  await continueStory();

  // Step 7 Content
  const step7Content = domGenerator.createTag("p", "");
  container.appendChild(step7Content);
  await typeAsync(
    step7Content,
    "Ship the project so you can actually show it off. But shipping isn't the finish line — leaving it there is. Come back to it often, work on it a little at a time, and let each return make it better than the last. Step 1 said it first: refine as you go, and revisit it once you're done — so keep revisiting.",
    35,
    15
  );

  // The thesis closes the whole story rather than Step 5 alone.
  const closing = domGenerator.createTag("p", "");
  container.appendChild(closing);
  await typeAsync(
    closing,
    "I am not the tools I use. What I do defines me.",
    35,
    15
  );

  // Outro (notes.md, 2026-12-12): once the story is told, point to the other
  // projects. The Project Terminal keeps the proof small and terminal-shaped.
  const projectsIntro = domGenerator.createTag("p", "");
  container.appendChild(projectsIntro);
  await typeAsync(
    projectsIntro,
    "You can check out my other projects here.",
    35,
    15
  );

  const projectsHeading = domGenerator.createTag("h2", "");
  container.appendChild(projectsHeading);
  await typeAsync(projectsHeading, "Other projects", 60, 20);

  await renderProjectTerminal(container);

  // Writing (notes.md, 2026-12-12): close the page with the Blog Posts and the
  // external TIL collection. These are links, not content imported into the
  // story; the reading pages live under blog/.
  const writingIntro = domGenerator.createTag("p", "");
  container.appendChild(writingIntro);
  await typeAsync(
    writingIntro,
    "I also write down what I learn and what I get wrong.",
    35,
    15
  );

  const writingHeading = domGenerator.createTag("h2", "");
  container.appendChild(writingHeading);
  await typeAsync(writingHeading, "Writing", 60, 20);

  await renderWritingSection(container);
}

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Creates an SVG namespace element with attributes and optional child nodes.
 * @param {string} tagName - SVG tag name (e.g. 'svg', 'path', 'rect', 'circle')
 * @param {Object} [attrs={}] - Attribute map for the element
 * @param {Element[]} [children=[]] - Child SVG elements to append
 * @returns {SVGElement}
 */
function createSvgElement(tagName, attrs = {}, children = []) {
  const element = document.createElementNS(SVG_NS, tagName);
  domGenerator.addAttribute(element, attrs);
  children.forEach((child) => element.appendChild(child));
  return element;
}

function addNavbar(onSettingsClick) {
  const navbar = domGenerator.createTag("nav", "", {
    className: "site-navbar",
    attrs: {
      "aria-label": "Main Navigation",
    },
  });

  // Left: Brand Button & Icon
  const brandButton = domGenerator.createTag("button", "", {
    className: "brand-link",
    attrs: {
      type: "button",
      "aria-label": "Open biodata",
    },
  });

  brandButton.addEventListener("click", () => {
    openBiodata();
  });

  // A focused button is activated by Space natively, which re-opens the
  // dialog right after closing it (focus is restored to this button).
  // Keep Enter for activation and let Space scroll the page instead.
  brandButton.addEventListener("keydown", (event) => {
    if (event.key !== " " && event.key !== "Spacebar") return;

    event.preventDefault();
    brandButton.blur();
    window.scrollBy({
      top: window.innerHeight * 0.9,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
        ? "auto"
        : "smooth",
    });
  });

  const brandSvg = createSvgElement(
    "svg",
    {
      xmlns: SVG_NS,
      viewBox: "0 0 208 211",
      class: "brand-icon-svg",
      "aria-hidden": "true",
      focusable: "false",
    },
    [
      createSvgElement("rect", {
        x: "5",
        y: "5",
        width: "198",
        height: "201",
        rx: "16",
        class: "brand-bg",
        fill: "var(--theme-bg, #0d0d0d)",
        stroke: "currentColor",
        "stroke-width": "10",
      }),
      createSvgElement("path", {
        class: "brand-glyph",
        d: BRAND_ICON_PATH,
        fill: "currentColor",
      }),
    ]
  );

  const brandIconContainer = domGenerator.createTag("span", brandSvg, {
    className: "brand-icon",
  });

  brandButton.appendChild(brandIconContainer);
  navbar.appendChild(brandButton);

  // Center: Title
  const title = domGenerator.createTag("h1", "Hello I am Jithin A", {
    className: "navbar-title",
  });
  navbar.appendChild(title);

  // Right: Settings button
  const gearSvg = createSvgElement(
    "svg",
    {
      xmlns: SVG_NS,
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    [
      createSvgElement("path", {
        d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
      }),
      createSvgElement("circle", {
        cx: "12",
        cy: "12",
        r: "3",
      }),
    ]
  );

  const settingsBtn = domGenerator.createTag("button", gearSvg, {
    className: "settings-icon",
    attrs: {
      type: "button",
      title: "Settings",
      "aria-label": "Settings",
    },
  });

  settingsBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    if (typeof onSettingsClick === "function") {
      onSettingsClick(event);
    } else {
      console.log("Settings clicked");
    }
  });

  navbar.appendChild(settingsBtn);
  body.appendChild(navbar);
  return navbar;
}

function addFooterBar() {
  const footerBar = domGenerator.createTag("footer", "", {
    className: "footer-bar",
  });

  // The idle footer is one full-width button. The Command Line mounts its own
  // row into the same footer later, so an input never sits inside a button.
  const hints = domGenerator.createTag(
    "button",
    "press h for help · : for commands · Tab complete",
    {
      className: "footer-hints",
      attrs: {
        type: "button",
        title: "Open keyboard help",
        "aria-label": "Open keyboard help",
      },
    }
  );

  hints.addEventListener("click", () => {
    openHelp();
  });

  footerBar.appendChild(hints);
  body.appendChild(footerBar);
  return footerBar;
}

// ─── Startup ──────────────────────────────────────────────────────────────────

// Apply persisted theme before anything renders
loadSavedTheme();

// The Intro Gate decides which experience starts. Nothing else — no navbar,
// no content, no Footer Bar, no Keyboard Layer — exists until it resolves.
const mode = await showIntroGate();
const simpleMode = mode === "simple";

// Simple Mode renders instantly; Rabbit Hole Mode always uses the typing story.
setTypingEnabled(!simpleMode);

// Add top navigation bar with brand icon, title, and settings
addNavbar(openSettings);

// Create dedicated main content container with standard max width
const mainContainer = domGenerator.createTag("main", "", {
  className: "main-content",
});
body.appendChild(mainContainer);

if (!simpleMode) {
  // Add persistent bottom bar with keyboard hints
  addFooterBar();

  // Install the global keyboard layer (h for help, : commands, vim navigation)
  installKeymap();
}

// Render portfolio content inside main container
renderPortfolio(mainContainer, { simpleMode });
