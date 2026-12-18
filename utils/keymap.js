"use strict";

import {
  openHelp,
  closeHelp,
  isHelpOpen,
} from "./helpMenu.js";
import {
  openCommandLine,
  openSearch,
  searchNext,
  searchPrevious,
  tabAutocomplete,
  isCommandLineOpen,
  focusCommandLine,
  showToast,
} from "./commandLine.js";
import { cyclePresetTheme } from "./settingsManager.js";

const LINE_SCROLL = 80;
const G_SEQUENCE_TIMEOUT = 600;

let installed = false;
let gPending = false;
let gTimer = null;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isTypingTarget(target) {
  return (
    target instanceof Element &&
    Boolean(
      target.closest(
        "input, textarea, select, [contenteditable='true'], .command-row"
      )
    )
  );
}

function hasBlockingModal() {
  return Boolean(
    document.querySelector(
      ".settings-backdrop:not(.help-backdrop), .biodata-backdrop"
    )
  );
}

function getScrollTarget() {
  if (!isHelpOpen()) return null;
  return document.querySelector(".help-dialog");
}

function scrollBy(delta) {
  const target = getScrollTarget();
  const behavior = prefersReducedMotion() ? "auto" : "smooth";

  if (target) {
    target.scrollBy({ top: delta, behavior });
  } else {
    window.scrollBy({ top: delta, behavior });
  }
}

function scrollToEdge(edge) {
  const target = getScrollTarget();
  const behavior = prefersReducedMotion() ? "auto" : "smooth";

  if (target) {
    target.scrollTo({
      top: edge === "top" ? 0 : target.scrollHeight,
      behavior,
    });
  } else {
    window.scrollTo({
      top:
        edge === "top"
          ? 0
          : document.documentElement.scrollHeight,
      behavior,
    });
  }
}

function halfPage() {
  const target = getScrollTarget();
  return (target ? target.clientHeight : window.innerHeight) / 2;
}

function resetGSequence() {
  gPending = false;

  if (gTimer) {
    clearTimeout(gTimer);
    gTimer = null;
  }
}

function startGSequence() {
  gPending = true;
  gTimer = setTimeout(resetGSequence, G_SEQUENCE_TIMEOUT);
}

function handleKeyDown(event) {
  if (event.defaultPrevented) return;
  if (isTypingTarget(event.target)) return;

  if (isCommandLineOpen()) {
    focusCommandLine();
    return;
  }

  if (event.metaKey || event.altKey) return;
  if (hasBlockingModal()) return;

  if (event.ctrlKey) {
    const key = event.key.toLowerCase();

    if (key === "d") {
      event.preventDefault();
      scrollBy(halfPage());
      return;
    }

    if (key === "u") {
      event.preventDefault();
      scrollBy(-halfPage());
      return;
    }

    return;
  }

  const key = event.key;
  const helpOpen = isHelpOpen();

  if (gPending) {
    resetGSequence();

    if (!event.repeat && key === "g") {
      event.preventDefault();
      scrollToEdge("top");
      return;
    }

    if (!event.repeat && key === "t") {
      event.preventDefault();
      const theme = cyclePresetTheme(1);
      if (theme) showToast(`theme: ${theme.label}`);
      return;
    }

    if (!event.repeat && key === "T") {
      event.preventDefault();
      const theme = cyclePresetTheme(-1);
      if (theme) showToast(`theme: ${theme.label}`);
      return;
    }
  }

  if (!event.repeat && key === "g") {
    event.preventDefault();
    startGSequence();
    return;
  }

  if (!event.repeat && (key === "h" || key === "?")) {
    event.preventDefault();

    if (helpOpen) {
      closeHelp();
    } else {
      openHelp();
    }
    return;
  }

  if (key === "q" || key === "Escape" || key === "Esc") {
    if (helpOpen) {
      event.preventDefault();
      if (!event.repeat) closeHelp();
    }
    return;
  }

  if (key === ":") {
    event.preventDefault();
    openCommandLine();
    return;
  }

  if (helpOpen && key === "Tab") {
    return;
  }

  if (key === "Tab") {
    event.preventDefault();
    tabAutocomplete(event.shiftKey ? -1 : 1);
    return;
  }

  if (key === "j") {
    event.preventDefault();
    scrollBy(LINE_SCROLL);
    return;
  }

  if (key === "k") {
    event.preventDefault();
    scrollBy(-LINE_SCROLL);
    return;
  }

  if (key === "G") {
    event.preventDefault();
    scrollToEdge("bottom");
    return;
  }

  if (key === "/") {
    event.preventDefault();

    if (helpOpen) {
      closeHelp();
    }

    openSearch();
    return;
  }

  if (helpOpen) return;

  if (key === "n") {
    event.preventDefault();
    searchNext();
    return;
  }

  if (key === "N") {
    event.preventDefault();
    searchPrevious();
  }
}

/**
 * Installs the global keyboard layer. Safe to call more than once.
 */
export function installKeymap() {
  if (installed) return;
  installed = true;
  window.addEventListener("keydown", handleKeyDown);
}
