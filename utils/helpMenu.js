"use strict";

import { domGenerator } from "./domGenerator.js";
import {
  isTypingEnabled,
  setTypingEnabled,
  onTypingChange,
} from "./typeAsync.js";
import {
  cyclePresetTheme,
  getCurrentPresetTheme,
  onThemeChange,
} from "./settingsManager.js";

const CLOSE_ANIMATION_MS = 280;

let backdrop = null;
let activeClose = null;
let isClosing = false;
let closingBackdrop = null;
let closeTimer = null;

/**
 * Whether the Help Dialog is currently open.
 * @returns {boolean}
 */
export function isHelpOpen() {
  return Boolean(backdrop) && !isClosing;
}

function createKey(keys) {
  return domGenerator.createTag("span", keys, {
    className: "help-key",
  });
}

function createRow(keys, description) {
  const desc = domGenerator.createTag("span", description, {
    className: "help-desc",
  });

  const row = domGenerator.createTag("div", [createKey(keys), desc], {
    className: "help-row",
  });

  return { row, desc };
}

function createActionRow(keys, description, onAction, ariaLabel) {
  const key = createKey(keys);
  const desc = domGenerator.createTag("span", description, {
    className: "help-desc",
  });

  const row = domGenerator.createTag("button", [key, desc], {
    className: "help-row help-row--action",
    attrs: {
      type: "button",
      "aria-label": ariaLabel,
    },
  });

  row.addEventListener("click", onAction);

  return { row, desc };
}

function createGroup(label, rows) {
  const labelEl = domGenerator.createTag("div", label, {
    className: "settings-section-label",
  });

  return domGenerator.createTag("section", [labelEl, ...rows], {
    className: "settings-section help-section",
  });
}

function buildHelpDialog() {
  const titleId = "help-title";

  const title = domGenerator.createTag("span", "[ HELP ]", {
    className: "settings-title",
    attrs: { id: titleId },
  });

  const closeButton = domGenerator.createTag("button", "✕", {
    className: "settings-close",
    attrs: {
      type: "button",
      "aria-label": "Close help",
    },
  });

  const titleBar = domGenerator.createTag("div", [title, closeButton], {
    className: "settings-titlebar",
  });

  const { row: typingRow, desc: typingDesc } = createActionRow(
    ":set typing true|false",
    "",
    () => {
      const enabled = setTypingEnabled(!isTypingEnabled());
      typingRow.setAttribute("aria-pressed", String(enabled));
    },
    "Toggle typing animation"
  );

  function updateTypingState() {
    typingDesc.textContent = `Typing animation: ${
      isTypingEnabled() ? "ON" : "OFF"
    } — click to toggle`;
    typingRow.setAttribute("aria-pressed", String(isTypingEnabled()));
  }

  updateTypingState();

  const { row: themeRow, desc: themeDesc } = createActionRow(
    "gt / gT",
    "",
    () => {
      cyclePresetTheme(1);
      updateThemeState();
    },
    "Apply the next preset theme"
  );

  function updateThemeState() {
    const theme = getCurrentPresetTheme();
    themeDesc.textContent = `Theme: ${
      theme ? theme.label : "custom"
    } — click for next`;
  }

  updateThemeState();

  const commandRow = createActionRow(
    ":",
    "Open the command line",
    () => {
      window.dispatchEvent(new CustomEvent("portfolio:opencommandline"));
    },
    "Open the command line"
  ).row;

  const dialogs = createGroup("> DIALOGS", [
    createRow("h / ?", "Toggle this help").row,
    createRow("q / Esc", "Close the active dialog").row,
    commandRow,
  ]);

  const commandLine = createGroup("> COMMAND LINE", [
    createRow("Tab", "Autocomplete / cycle candidates").row,
    createRow("Shift+Tab", "Previous candidate").row,
    createRow("↑ / ↓", "Command history").row,
    createRow("Enter", "Run the command").row,
    createRow(":set theme <name>", "Apply a preset theme").row,
  ]);

  const search = createGroup("> SEARCH", [
    createRow("/text", "Search the page").row,
    createRow("n / N", "Next / previous match").row,
    createRow(":noh", "Clear search highlights").row,
  ]);

  const navigation = createGroup("> NAVIGATION", [
    createRow("j / k", "Scroll one line").row,
    createRow("Ctrl+d / Ctrl+u", "Scroll half a page").row,
    createRow("gg / G", "Jump to top / bottom").row,
  ]);

  const typing = createGroup("> TYPING", [
    typingRow,
    createRow(":set typing", "Show current state").row,
    createRow(":set typing!", "Toggle the current state").row,
  ]);

  const theme = createGroup("> THEME", [themeRow]);

  const footer = domGenerator.createTag(
    "div",
    "Press h or Esc to close",
    {
      className: "help-footer",
    }
  );

  const body = domGenerator.createTag(
    "div",
    [dialogs, commandLine, search, navigation, typing, theme, footer],
    { className: "help-body" }
  );

  const dialog = domGenerator.createTag("div", [titleBar, body], {
    className: "settings-dialog help-dialog",
    attrs: {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": titleId,
      tabindex: "-1",
    },
  });

  const backdropEl = domGenerator.createTag("div", dialog, {
    className: "settings-backdrop help-backdrop",
  });

  return {
    backdrop: backdropEl,
    closeButton,
    updateTypingState,
    updateThemeState,
  };
}

/**
 * Opens the Help Dialog. Does nothing if another modal is open.
 */
export function openHelp() {
  if (backdrop) return;

  // Reopening during the close animation replaces the outgoing dialog instead
  // of stacking two of them or ignoring the key press.
  if (isClosing) {
    clearTimeout(closeTimer);
    closeTimer = null;

    if (closingBackdrop) closingBackdrop.remove();

    closingBackdrop = null;
    isClosing = false;
  }

  if (
    document.querySelector(
      ".settings-backdrop:not(.help-backdrop), .biodata-backdrop"
    )
  ) {
    return;
  }

  const previouslyFocused = document.activeElement;
  const {
    backdrop: backdropEl,
    closeButton,
    updateTypingState,
    updateThemeState,
  } = buildHelpDialog();

  const offTyping = onTypingChange(updateTypingState);
  const offTheme = onThemeChange(updateThemeState);

  let closed = false;

  function close() {
    if (closed) return;
    closed = true;

    isClosing = true;
    activeClose = null;
    offTyping();
    offTheme();

    domGenerator.removeClass(backdropEl, "open");
    backdrop = null;
    closingBackdrop = backdropEl;

    if (previouslyFocused instanceof HTMLElement) {
      previouslyFocused.focus();
    }

    closeTimer = setTimeout(() => {
      backdropEl.remove();
      closingBackdrop = null;
      closeTimer = null;
      isClosing = false;
    }, CLOSE_ANIMATION_MS);
  }

  activeClose = close;
  backdrop = backdropEl;

  closeButton.addEventListener("click", close);
  backdropEl.addEventListener("click", (event) => {
    if (event.target === backdropEl) close();
  });

  document.body.appendChild(backdropEl);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (closed) return;
      domGenerator.addClass(backdropEl, "open");
      closeButton.focus();
    });
  });
}

/**
 * Closes the Help Dialog if it is open.
 */
export function closeHelp() {
  if (activeClose) activeClose();
}
