"use strict";

import { domGenerator } from "./domGenerator.js";
import PROFILE_IMAGE from "../assets/images/profile.jpg";
import UPI_QR_IMAGE from "../assets/images/upi-qr.png";
const UPI_ID = "jithin396-2@okhdfcbank";
const EMAIL = "jithin396@gmail.com";
const INSTAGRAM_URL = "https://www.instagram.com/_jithin_aji_/";
const GITHUB_URL = "https://github.com/JithinAji";

export { EMAIL, GITHUB_URL };

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const CLOSE_ANIMATION_MS = 280;

/**
 * Builds a paragraph from ordered text fragments and link nodes.
 * @param {Array<string|Node>} parts - Text fragments and inline link elements
 * @returns {HTMLElement}
 */
function createParagraph(parts) {
  const nodes = parts.map((part) =>
    typeof part === "string" ? document.createTextNode(part) : part
  );

  return domGenerator.createTag("p", nodes, {
    className: "biodata-text",
  });
}

/**
 * Creates a link for the Biodata Dialog.
 * @param {string} text - Visible link text
 * @param {string} href - Destination URL
 * @param {boolean} [external=false] - Whether to open in a new tab
 * @returns {HTMLAnchorElement}
 */
function createLink(text, href, external = false) {
  const attrs = { href };

  if (external) {
    attrs.target = "_blank";
    attrs.rel = "noopener noreferrer";
  }

  return domGenerator.createTag("a", text, {
    className: "terminal-link biodata-link",
    attrs,
  });
}

/**
 * Builds the "Buy me anything" section of the Biodata Dialog.
 * @returns {HTMLElement}
 */
function buildBuySection() {
  const titleId = "biodata-buy-title";

  const title = domGenerator.createTag("h2", "Buy me anything", {
    className: "biodata-buy-title",
    attrs: { id: titleId },
  });

  const qr = domGenerator.createTag("img", "", {
    className: "biodata-buy-qr",
    attrs: {
      src: UPI_QR_IMAGE,
      alt: "UPI QR code to pay Jithin A",
    },
  });

  const qrWrap = domGenerator.createTag("div", qr, {
    className: "biodata-buy-qr-wrap",
  });

  const upi = domGenerator.createTag("p", `UPI: ${UPI_ID}`, {
    className: "biodata-buy-upi",
  });

  const note = createParagraph([
    "If you ",
    createLink("mail me", `mailto:${EMAIL}`),
    " the screenshot and ask me any particular thing to buy, I will buy it and send you a picture.",
  ]);

  const info = domGenerator.createTag("div", [upi, note], {
    className: "biodata-buy-info",
  });

  const body = domGenerator.createTag("div", [qrWrap, info], {
    className: "biodata-buy-body",
  });

  return domGenerator.createTag("section", [title, body], {
    className: "biodata-buy",
    attrs: { "aria-labelledby": titleId },
  });
}

/**
 * Builds the Biodata Dialog DOM tree.
 * @returns {{backdrop: HTMLElement, dialog: HTMLElement, closeButton: HTMLButtonElement}}
 */
function buildBiodataDialog() {
  const titleId = "biodata-title";

  const title = domGenerator.createTag("span", "[ BIODATA ]", {
    className: "biodata-title",
    attrs: { id: titleId },
  });

  const closeButton = domGenerator.createTag("button", "✕", {
    className: "biodata-close",
    attrs: {
      type: "button",
      "aria-label": "Close biodata",
    },
  });

  const titleBar = domGenerator.createTag("div", [title, closeButton], {
    className: "biodata-titlebar",
  });

  const photo = domGenerator.createTag("img", "", {
    className: "biodata-photo",
    attrs: {
      src: PROFILE_IMAGE,
      alt: "Portrait of Jithin A",
    },
  });

  const photoWrap = domGenerator.createTag("div", photo, {
    className: "biodata-photo-wrap",
  });

  const emailLink = createLink(EMAIL, `mailto:${EMAIL}`);
  const instagramLink = createLink(INSTAGRAM_URL, INSTAGRAM_URL, true);
  const githubLink = createLink(GITHUB_URL, GITHUB_URL, true);

  const content = domGenerator.createTag(
    "div",
    [
      createParagraph([
        "If you find something interesting, and if you think I will find it interesting, mail me at ",
        emailLink,
        ".",
      ]),
      createParagraph(["PS: I like chess, weird things, and you."]),
      createParagraph([
        "If you want to check out my not-so-cool drawings, my Instagram is ",
        instagramLink,
      ]),
      createParagraph([
        "If you like coding, follow me on GitHub at ",
        githubLink,
      ]),
    ],
    { className: "biodata-content" }
  );

  const main = domGenerator.createTag("div", [photoWrap, content], {
    className: "biodata-main",
  });

  const body = domGenerator.createTag("div", [main, buildBuySection()], {
    className: "biodata-body",
  });

  const dialog = domGenerator.createTag("div", [titleBar, body], {
    className: "biodata-dialog",
    attrs: {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": titleId,
      tabindex: "-1",
    },
  });

  const backdrop = domGenerator.createTag("div", dialog, {
    className: "biodata-backdrop",
  });

  return { backdrop, dialog, closeButton };
}

/**
 * Opens the Biodata Dialog.
 */
export function openBiodata() {
  if (document.querySelector(".biodata-backdrop")) return;

  const { backdrop, dialog, closeButton } = buildBiodataDialog();
  const previouslyFocused = document.activeElement;
  const previousOverflow = document.body.style.overflow;
  let isClosed = false;

  function closeBiodata() {
    if (isClosed) return;
    isClosed = true;

    document.removeEventListener("keydown", handleKeyDown);
    document.body.style.overflow = previousOverflow;
    domGenerator.removeClass(backdrop, "open");

    if (previouslyFocused instanceof HTMLElement) {
      previouslyFocused.focus();
    }

    setTimeout(() => backdrop.remove(), CLOSE_ANIMATION_MS);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" || event.key === "Esc") {
      event.preventDefault();
      closeBiodata();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = Array.from(
      dialog.querySelectorAll(FOCUSABLE_SELECTOR)
    ).filter((element) => element.offsetParent !== null);

    if (focusable.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === dialog)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  closeButton.addEventListener("click", closeBiodata);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeBiodata();
  });

  document.addEventListener("keydown", handleKeyDown);
  document.body.style.overflow = "hidden";
  document.body.appendChild(backdrop);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (isClosed) return;
      domGenerator.addClass(backdrop, "open");
      closeButton.focus();
    });
  });
}
