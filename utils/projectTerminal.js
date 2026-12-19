"use strict";

import PROJECTS from "../data/projects.json";
import { domGenerator } from "./domGenerator.js";
import { typeAsync } from "./typeAsync.js";

const TYPING_SPEED = 28;
const TYPING_VARIATION = 12;

/**
 * Builds one Project Entry's markup without its typed text or links.
 * @returns {{ item: HTMLLIElement, name: HTMLElement, description: HTMLElement, links: HTMLElement }}
 */
export function createProjectEntry() {
  const name = domGenerator.createTag("div", "", {
    className: "terminal-project-name",
  });

  const description = domGenerator.createTag("span", "", {
    className: "terminal-project-description",
  });

  const links = domGenerator.createTag("span", "", {
    className: "terminal-project-links",
  });

  const meta = domGenerator.createTag("div", [description, links], {
    className: "terminal-project-meta",
  });

  const item = domGenerator.createTag("li", [name, meta], {
    className: "terminal-project",
  });

  return { item, name, description, links };
}

/**
 * Appends the `code` followed by `demo` link for a project.
 * @param {HTMLElement} container
 * @param {Object} project
 */
export function appendProjectLinks(container, project) {
  const links = [
    {
      label: "code",
      href: project.codeUrl,
      ariaLabel: `${project.title} source code on GitHub`,
    },
    {
      label: "demo",
      href: project.demoUrl,
      ariaLabel: `${project.title} live demo`,
    },
  ].filter((link) => Boolean(link.href));

  links.forEach((link, index) => {
    if (index > 0) {
      container.appendChild(
        domGenerator.createTag("span", "·", {
          className: "terminal-link-separator",
          attrs: { "aria-hidden": "true" },
        })
      );
    }

    container.appendChild(
      domGenerator.createTag("a", link.label, {
        className: "terminal-link",
        attrs: {
          href: link.href,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": link.ariaLabel,
        },
      })
    );
  });
}

/**
 * Renders the Project Terminal: a small, typed project list in the portfolio's
 * normal text style. The heading is typed by the caller so it stays part of the
 * portfolio narrative.
 * @param {HTMLElement} container
 * @returns {Promise<HTMLElement>}
 */
export async function renderProjectTerminal(container) {
  const section = domGenerator.createTag("section", "", {
    className: "project-terminal",
    attrs: { "aria-label": "Other projects" },
  });

  const list = domGenerator.createTag("ul", "", {
    className: "terminal-projects",
  });
  section.appendChild(list);

  container.appendChild(section);

  for (const project of PROJECTS) {
    const { item, name, description, links } = createProjectEntry();
    list.appendChild(item);

    await typeAsync(name, `${project.title}/`, TYPING_SPEED, TYPING_VARIATION);
    await typeAsync(
      description,
      project.description,
      TYPING_SPEED,
      TYPING_VARIATION
    );

    appendProjectLinks(links, project);
  }

  return section;
}
