"use strict";

import PROJECTS from "../data/projects.json";
import { EMAIL, GITHUB_URL } from "./biodata.js";
import { domGenerator } from "./domGenerator.js";
import {
  appendProjectLinks,
  createProjectEntry,
} from "./projectTerminal.js";

const ROLE = "Front-end Engineer";

const SMALL_BIO =
  "Front-end engineer working with JavaScript, HTML, CSS, Node.js, and Git. " +
  "I build small, focused tools and libraries — including a typing animation " +
  "library, a DOM generation utility, and experiments with reactivity and " +
  "state management — and I write about what I learn along the way.";

// Unified Projects Section for Simple Mode (ADR 0007): the in-story work and
// the Project Terminal entries in one list, strongest proof first. The two
// data/projects.json entries are reused verbatim; entries without a public
// URL simply carry no links.
const SIMPLE_MODE_PROJECTS = [
  {
    title: "TypeIt",
    description:
      "A typing animation library with a few customization options.",
    codeUrl: "https://github.com/JithinAji/TypeIt",
    demoUrl: "https://jithinaji.github.io/TypeIt/",
  },
  ...PROJECTS,
  {
    title: "domGenerator.js",
    description:
      "A utility for DOM manipulation that dynamically generates HTML content.",
  },
  {
    title: "portfolioversion2",
    description:
      "This portfolio: a terminal-themed site with a custom DOM utility, " +
      "typing library, and vim-style keyboard layer.",
    codeUrl: "https://github.com/JithinAji/portfolioversion2",
  },
];

function createContactLine() {
  return domGenerator.createTag(
    "p",
    [
      domGenerator.createTag("a", EMAIL, {
        className: "terminal-link",
        attrs: { href: `mailto:${EMAIL}` },
      }),
      domGenerator.createTag("span", " · ", {
        attrs: { "aria-hidden": "true" },
      }),
      domGenerator.createTag("a", "GitHub", {
        className: "terminal-link",
        attrs: {
          href: GITHUB_URL,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": "Jithin A on GitHub",
        },
      }),
    ],
    { className: "simple-mode-contact" }
  );
}

/**
 * Renders the Simple Mode priority block (ADR 0007): role and contact line,
 * then the Small Bio and the unified Projects Section, ahead of the story.
 * The active Theme is untouched — this block only adds content, in the
 * existing terminal styles. Rendered synchronously: Simple Mode has no
 * Typing Animation.
 * @param {HTMLElement} container
 * @returns {HTMLElement}
 */
export function renderSimpleModePriority(container) {
  const block = domGenerator.createTag("section", "", {
    className: "simple-mode-priority",
  });

  block.appendChild(
    domGenerator.createTag("p", ROLE, { className: "simple-mode-role" })
  );
  block.appendChild(createContactLine());

  block.appendChild(domGenerator.createTag("h2", "Bio"));
  block.appendChild(domGenerator.createTag("p", SMALL_BIO));

  block.appendChild(domGenerator.createTag("h2", "Projects"));
  const list = domGenerator.createTag("ul", "", {
    className: "terminal-projects",
  });
  for (const project of SIMPLE_MODE_PROJECTS) {
    const { item, name, description, links } = createProjectEntry();
    name.textContent = project.title;
    description.textContent = project.description;
    appendProjectLinks(links, project);
    list.appendChild(item);
  }
  block.appendChild(list);

  container.appendChild(block);
  return block;
}
