"use strict";

import WRITING from "../data/writing.json";
import { domGenerator } from "./domGenerator.js";
import { typeAsync } from "./typeAsync.js";

const TYPING_SPEED = 14;
const TYPING_VARIATION = 8;

/**
 * Builds one Writing Entry's markup without its typed text or links.
 * @returns {{ item: HTMLLIElement, name: HTMLElement, description: HTMLElement, links: HTMLElement }}
 */
function createWritingEntry() {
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
 * Appends a single terminal-style link to a Writing Entry.
 * @param {HTMLElement} container
 * @param {string} label
 * @param {string} href
 * @param {string} ariaLabel
 * @param {boolean} [external=false]
 */
function appendLink(container, label, href, ariaLabel, external = false) {
  const attrs = {
    href,
    "aria-label": ariaLabel,
  };

  if (external) {
    attrs.target = "_blank";
    attrs.rel = "noopener noreferrer";
  }

  container.appendChild(
    domGenerator.createTag("span", "·", {
      className: "terminal-link-separator",
      attrs: { "aria-hidden": "true" },
    })
  );

  container.appendChild(
    domGenerator.createTag("a", label, {
      className: "terminal-link",
      attrs,
    })
  );
}

/**
 * Renders the Writing Section: one Project Terminal-style row per Blog Post,
 * followed by the TIL row. The heading and bridge line are typed by the caller
 * so they stay part of the portfolio narrative.
 * @param {HTMLElement} container
 * @returns {Promise<HTMLElement>}
 */
export async function renderWritingSection(container) {
  const section = domGenerator.createTag("section", "", {
    className: "writing-section",
    attrs: { "aria-label": "Writing" },
  });

  const list = domGenerator.createTag("ul", "", {
    className: "terminal-projects",
  });
  section.appendChild(list);

  container.appendChild(section);

  for (const post of WRITING.posts) {
    const { item, name, description, links } = createWritingEntry();
    list.appendChild(item);

    await typeAsync(name, post.title, TYPING_SPEED, TYPING_VARIATION);
    await typeAsync(
      description,
      `${post.date} · ${post.readTime} · ${post.tag}`,
      TYPING_SPEED,
      TYPING_VARIATION
    );

    appendLink(
      links,
      "read",
      `./blog/${post.slug}/`,
      `Read ${post.title}`
    );
  }

  const { item, name, description, links } = createWritingEntry();
  list.appendChild(item);

  await typeAsync(name, `${WRITING.til.title}/`, TYPING_SPEED, TYPING_VARIATION);
  await typeAsync(
    description,
    WRITING.til.description,
    TYPING_SPEED,
    TYPING_VARIATION
  );

  appendLink(
    links,
    "browse",
    WRITING.til.url,
    "Browse TIL notes on GitHub",
    true
  );

  return section;
}
