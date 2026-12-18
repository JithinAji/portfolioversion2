"use strict";

import { domGenerator } from "./domGenerator.js";
import { isTypingEnabled, setTypingEnabled } from "./typeAsync.js";
import { openHelp, isHelpOpen, closeHelp } from "./helpMenu.js";
import {
  applyPresetTheme,
  findPresetTheme,
  getCurrentPresetTheme,
  getPresetThemes,
} from "./settingsManager.js";

const COMMANDS = ["set", "q", "quit", "help", "noh", "nohlsearch"];
const OPTIONS = ["typing", "theme"];
const BOOLEANS = ["true", "false", "on", "off"];
const HISTORY_LIMIT = 50;
const TOAST_DURATION = 1800;

const SEARCH_ALL_HIGHLIGHT = "portfolio-search-all";
const SEARCH_CURRENT_HIGHLIGHT = "portfolio-search-current";
const OPEN_COMMAND_LINE_EVENT = "portfolio:opencommandline";

let footerBar = null;
let commandRow = null;
let input = null;
let promptEl = null;
let candidatesEl = null;
let messageEl = null;
let toastEl = null;
let toastTimer = null;

let isOpen = false;
let mode = "command";
let completion = null;

let history = [];
let historyIndex = 0;
let historyDraft = "";

let searchCommitted = { query: "", index: -1, visible: false };
let searchDraft = { query: "", ranges: [], index: -1 };
let searchSession = null;
let searchObserver = null;
let searchRefreshFrame = null;

// ─── DOM ──────────────────────────────────────────────────────────────────────

function ensureLayer() {
  if (footerBar) return;

  footerBar = document.querySelector(".footer-bar");
  if (!footerBar) return;

  promptEl = domGenerator.createTag("span", ":", {
    className: "command-prompt",
  });

  input = domGenerator.createTag("input", "", {
    className: "command-input",
    attrs: {
      type: "text",
      spellcheck: "false",
      autocomplete: "off",
      autocapitalize: "off",
      "aria-label": "Command line",
    },
  });

  messageEl = domGenerator.createTag("span", "", {
    className: "command-message",
    attrs: {
      role: "status",
      "aria-live": "polite",
    },
  });

  commandRow = domGenerator.createTag("div", [promptEl, input, messageEl], {
    className: "command-row",
  });

  candidatesEl = domGenerator.createTag("div", "", {
    className: "candidate-strip",
    attrs: {
      "aria-hidden": "true",
    },
  });

  footerBar.appendChild(commandRow);
  document.body.appendChild(candidatesEl);

  input.addEventListener("keydown", handleInputKeyDown);
  input.addEventListener("input", handleInput);
  window.addEventListener("resize", positionFixedRows);
}

function ensureToast() {
  if (toastEl) return;

  toastEl = domGenerator.createTag("div", "", {
    className: "command-toast",
    attrs: {
      role: "status",
      "aria-live": "polite",
    },
  });

  document.body.appendChild(toastEl);
}

function positionFixedRows() {
  const footerHeight = footerBar ? footerBar.offsetHeight : 32;

  if (candidatesEl) {
    candidatesEl.style.bottom = `${footerHeight}px`;
  }

  if (toastEl) {
    const stripHeight =
      candidatesEl && candidatesEl.classList.contains("open")
        ? candidatesEl.offsetHeight
        : 0;
    toastEl.style.bottom = `${footerHeight + stripHeight + 8}px`;
  }
}

function focusInput() {
  if (!isOpen) return;
  input.focus({ preventScroll: true });
}

function setPrompt(prompt) {
  promptEl.textContent = prompt;
}

function setMessage(message, isError = false) {
  messageEl.textContent = message;
  domGenerator.removeClass(messageEl, "error");

  if (isError) {
    domGenerator.addClass(messageEl, "error");
  }
}

function clearMessage() {
  if (!messageEl) return;
  messageEl.textContent = "";
  domGenerator.removeClass(messageEl, "error");
}

function hideCandidates() {
  if (!candidatesEl) return;
  candidatesEl.replaceChildren();
  domGenerator.removeClass(candidatesEl, "open");
  candidatesEl.setAttribute("aria-hidden", "true");
}

// ─── Public state ─────────────────────────────────────────────────────────────

export function isCommandLineOpen() {
  return isOpen;
}

export function focusCommandLine() {
  if (isOpen) focusInput();
}

/**
 * Shows a short message above the footer.
 * @param {string} message
 */
export function showToast(message) {
  ensureToast();
  toastEl.textContent = message;
  domGenerator.addClass(toastEl, "open");
  positionFixedRows();

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    domGenerator.removeClass(toastEl, "open");
  }, TOAST_DURATION);
}

// ─── Open / close ─────────────────────────────────────────────────────────────

/**
 * Opens the command line in command mode.
 * @param {string} [initialValue=""]
 */
export function openCommandLine(initialValue = "") {
  ensureLayer();

  if (isHelpOpen()) {
    closeHelp();
  }

  if (isOpen && mode === "search") {
    cancelSearchDraft();
  }

  mode = "command";
  isOpen = true;
  historyIndex = history.length;
  historyDraft = initialValue;

  setPrompt(":");
  input.value = initialValue;
  completion = null;
  clearMessage();
  hideCandidates();
  domGenerator.addClass(footerBar, "command-open");
  positionFixedRows();
  focusInput();

  const caret = input.value.length;
  input.setSelectionRange(caret, caret);
}

/**
 * Opens the search prompt.
 */
export function openSearch() {
  ensureLayer();

  if (isHelpOpen()) {
    closeHelp();
  }

  if (isOpen && mode === "search") {
    focusInput();
    return;
  }

  mode = "search";
  isOpen = true;
  historyIndex = history.length;

  setPrompt("/");
  input.value = "";
  completion = null;
  clearMessage();
  hideCandidates();

  searchSession = {
    previousQuery: searchCommitted.query,
    previousIndex: searchCommitted.index,
    previousVisible: searchCommitted.visible,
    scrollY: window.scrollY,
  };
  searchDraft = { query: "", ranges: [], index: -1 };

  ensureSearchObserver();
  positionFixedRows();
  domGenerator.addClass(footerBar, "command-open");
  focusInput();
  input.setSelectionRange(0, 0);
}

/**
 * Closes the command line. Search drafts are cancelled; committed searches
 * keep their highlights.
 * @param {{commit?: boolean}} [options]
 */
export function closeCommandLine(options = {}) {
  if (!isOpen) return;

  const commit = Boolean(options.commit);

  if (mode === "search" && !commit) {
    cancelSearchDraft();
  }

  isOpen = false;
  mode = "command";
  domGenerator.removeClass(footerBar, "command-open");
  input.blur();
  input.value = "";
  completion = null;
  hideCandidates();
  clearMessage();
  searchDraft = { query: "", ranges: [], index: -1 };
}

// ─── Input handling ───────────────────────────────────────────────────────────

function handleInputKeyDown(event) {
  if (event.key === "Escape" || event.key === "Esc") {
    event.preventDefault();
    event.stopPropagation();
    closeCommandLine();
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    event.stopPropagation();

    if (mode === "search") {
      commitSearch();
    } else {
      submitCommand();
    }
    return;
  }

  if (event.key === "Tab") {
    event.preventDefault();
    event.stopPropagation();
    complete(event.shiftKey ? -1 : 1);
    return;
  }

  if (mode === "command" && event.key === "ArrowUp") {
    event.preventDefault();
    navigateHistory(-1);
    return;
  }

  if (mode === "command" && event.key === "ArrowDown") {
    event.preventDefault();
    navigateHistory(1);
    return;
  }
}

function handleInput() {
  completion = null;
  clearMessage();

  hideCandidates();

  if (mode === "search") {
    runSearchDraft(input.value);
  }
}

// ─── Completion ───────────────────────────────────────────────────────────────

function getCompletionContext(value) {
  const leading = (value.match(/^\s*/) || [""])[0].length;
  const trimmed = value.slice(leading);

  if (!trimmed) {
    return {
      start: value.length,
      end: value.length,
      prefix: "",
      kind: "command",
    };
  }

  const firstSpace = trimmed.search(/\s/);

  if (firstSpace === -1) {
    return {
      start: leading,
      end: value.length,
      prefix: trimmed,
      kind: "command",
    };
  }

  const command = trimmed.slice(0, firstSpace).toLowerCase();
  if (command !== "set") return null;

  const rest = trimmed.slice(firstSpace + 1).replace(/^\s+/, "");
  const restStart = value.length - rest.length;

  if (!rest) {
    return {
      start: value.length,
      end: value.length,
      prefix: "",
      kind: "option",
    };
  }

  const optionToken = (rest.match(/^\S+/) || [""])[0];
  const option = optionToken.toLowerCase();

  if (rest.length === optionToken.length) {
    return {
      start: restStart,
      end: value.length,
      prefix: optionToken,
      kind: "option",
    };
  }

  const valueQuery = rest.slice(optionToken.length).replace(/^\s+/, "");
  const valueStart = value.length - valueQuery.length;

  if (option === "typing") {
    return {
      start: valueStart,
      end: value.length,
      prefix: valueQuery.trimEnd(),
      kind: "boolean",
    };
  }

  if (option === "theme") {
    return {
      start: valueStart,
      end: value.length,
      prefix: valueQuery.trimEnd(),
      kind: "theme",
    };
  }

  return null;
}

function getCandidates(context) {
  const prefix = context.prefix.toLowerCase();

  if (context.kind === "command") {
    return COMMANDS.filter((command) => command.startsWith(prefix));
  }

  if (context.kind === "option") {
    return OPTIONS.filter((option) => option.startsWith(prefix));
  }

  if (context.kind === "boolean") {
    return BOOLEANS.filter((value) => value.startsWith(prefix));
  }

  if (context.kind === "theme") {
    const seen = new Set();

    return getPresetThemes()
      .filter((theme) => {
        return (
          !prefix ||
          theme.id.toLowerCase().startsWith(prefix) ||
          theme.label.toLowerCase().startsWith(prefix)
        );
      })
      .map((theme) => theme.label)
      .filter((label) => {
        if (seen.has(label)) return false;
        seen.add(label);
        return true;
      });
  }

  return [];
}

function applyCompletion() {
  const candidate = completion.matches[completion.index];
  const suffix =
    completion.kind === "command" || completion.kind === "option" ? " " : "";

  input.value =
    completion.base.slice(0, completion.start) +
    candidate +
    suffix +
    completion.base.slice(completion.end);

  const caret = completion.start + candidate.length + suffix.length;
  input.setSelectionRange(caret, caret);
}

function renderCandidates(matches, activeIndex = -1) {
  candidatesEl.replaceChildren();

  if (!matches.length) {
    hideCandidates();
    return;
  }

  domGenerator.addClass(candidatesEl, "open");
  candidatesEl.setAttribute("aria-hidden", "false");

  matches.forEach((candidate, index) => {
    const chip = domGenerator.createTag("button", candidate, {
      className:
        index === activeIndex
          ? "candidate-chip active"
          : "candidate-chip",
      attrs: {
        type: "button",
        tabindex: "-1",
      },
    });

    chip.addEventListener("mousedown", (event) => event.preventDefault());
    chip.addEventListener("click", () => {
      const context = getCompletionContext(input.value);
      if (!context) return;

      completion = {
        base: input.value,
        start: context.start,
        end: context.end,
        matches,
        index,
        kind: context.kind,
      };

      applyCompletion();
      renderCandidates(matches, index);
      input.focus({ preventScroll: true });
    });

    candidatesEl.appendChild(chip);
  });

  positionFixedRows();
}

function complete(direction) {
  if (mode !== "command") return;

  if (!completion) {
    const context = getCompletionContext(input.value);
    if (!context) return;

    const matches = getCandidates(context);
    if (!matches.length) return;

    completion = {
      base: input.value,
      start: context.start,
      end: context.end,
      matches,
      index: direction < 0 ? matches.length - 1 : 0,
      kind: context.kind,
    };
  } else {
    const count = completion.matches.length;
    completion.index = (completion.index + direction + count) % count;
  }

  applyCompletion();
  renderCandidates(completion.matches, completion.index);
}

/**
 * Completes the token under the caret, opening the command line if needed.
 * @param {1|-1} [direction=1]
 */
export function tabAutocomplete(direction = 1) {
  if (!isOpen || mode !== "command") {
    openCommandLine();
  }

  complete(direction);
}

// ─── History ──────────────────────────────────────────────────────────────────

function addToHistory(line) {
  if (!line) return;

  if (history[history.length - 1] !== line) {
    history.push(line);
  }

  if (history.length > HISTORY_LIMIT) {
    history = history.slice(-HISTORY_LIMIT);
  }

  historyIndex = history.length;
  historyDraft = "";
}

function navigateHistory(direction) {
  if (!history.length) return;

  if (historyIndex === history.length) {
    historyDraft = input.value;
  }

  historyIndex = Math.max(
    0,
    Math.min(history.length, historyIndex + direction)
  );

  input.value =
    historyIndex === history.length
      ? historyDraft
      : history[historyIndex];

  completion = null;
  clearMessage();
  hideCandidates();

  const caret = input.value.length;
  input.setSelectionRange(caret, caret);
}

// ─── Commands ─────────────────────────────────────────────────────────────────

function submitCommand() {
  const raw = input.value;
  const line = raw.trim();

  addToHistory(raw);

  if (!line) {
    closeCommandLine();
    return;
  }

  const parts = line.split(/\s+/);
  const command = parts[0].toLowerCase();

  if (command === "set") {
    handleSet(parts.slice(1));
    return;
  }

  if (command === "q" || command === "quit" || command === "q!") {
    closeCommandLine();
    if (isHelpOpen()) closeHelp();
    return;
  }

  if (command === "help") {
    closeCommandLine();
    openHelp();
    return;
  }

  if (command === "noh" || command === "nohlsearch") {
    clearSearchHighlights();
    closeCommandLine();
    return;
  }

  setMessage(`E492: Not an editor command: ${parts[0]}`, true);
}

function handleSet(args) {
  if (!args.length) {
    closeCommandLine();
    showToast("set: typing theme");
    return;
  }

  let option = args[0].toLowerCase();
  let bang = false;

  if (option.endsWith("!")) {
    bang = true;
    option = option.slice(0, -1);
  }

  if (option === "typing") {
    if (bang) {
      const enabled = setTypingEnabled(!isTypingEnabled());
      closeCommandLine();
      showToast(`typing animation ${enabled ? "on" : "off"}`);
      return;
    }

    const value = args[1]?.toLowerCase();

    if (!value) {
      closeCommandLine();
      showToast(`typing=${isTypingEnabled() ? "on" : "off"}`);
      return;
    }

    if (value === "true" || value === "on") {
      setTypingEnabled(true);
      closeCommandLine();
      showToast("typing animation on");
      return;
    }

    if (value === "false" || value === "off") {
      setTypingEnabled(false);
      closeCommandLine();
      showToast("typing animation off");
      return;
    }

    setMessage(`E474: Invalid argument: ${args[1]}`, true);
    return;
  }

  if (option === "theme") {
    const name = args.slice(1).join(" ").trim();

    if (!name) {
      closeCommandLine();
      const current = getCurrentPresetTheme();
      showToast(`theme: ${current ? current.label : "custom"}`);
      return;
    }

    const theme = findPresetTheme(name);

    if (!theme) {
      setMessage(`E185: Cannot find color scheme '${name}'`, true);
      return;
    }

    applyPresetTheme(theme);
    closeCommandLine();
    showToast(`theme: ${theme.label}`);
    return;
  }

  setMessage(`E518: Unknown option: ${option}`, true);
}

// ─── Search ───────────────────────────────────────────────────────────────────

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canUseHighlights() {
  return (
    typeof CSS !== "undefined" &&
    Boolean(CSS.highlights) &&
    typeof Highlight === "function"
  );
}

function clearHighlights() {
  if (!canUseHighlights()) return;

  CSS.highlights.delete(SEARCH_ALL_HIGHLIGHT);
  CSS.highlights.delete(SEARCH_CURRENT_HIGHLIGHT);
}

function applyHighlights(ranges, currentIndex) {
  if (!canUseHighlights()) return;

  CSS.highlights.set(
    SEARCH_ALL_HIGHLIGHT,
    new Highlight(...ranges)
  );

  const current = ranges[currentIndex];

  if (current) {
    CSS.highlights.set(
      SEARCH_CURRENT_HIGHLIGHT,
      new Highlight(current)
    );
  } else {
    CSS.highlights.delete(SEARCH_CURRENT_HIGHLIGHT);
  }
}

function collectMatches(query) {
  const root =
    document.querySelector(".main-content") || document.body;
  const needle = query.toLowerCase();
  const ranges = [];

  if (!needle) return ranges;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) {
        return NodeFilter.FILTER_REJECT;
      }

      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;

      if (
        parent.closest(
          "script, style, .footer-bar, .candidate-strip, .command-toast, .settings-backdrop, .help-backdrop, .biodata-backdrop"
        )
      ) {
        return NodeFilter.FILTER_REJECT;
      }

      return NodeFilter.FILTER_ACCEPT;
    },
  });

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.nodeValue;
    const haystack = text.toLowerCase();
    let from = 0;

    while (from <= haystack.length) {
      const at = haystack.indexOf(needle, from);
      if (at === -1) break;

      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + query.length);
      ranges.push(range);

      from = at + Math.max(needle.length, 1);
    }
  }

  return ranges;
}

function ensureSearchObserver() {
  if (searchObserver || typeof MutationObserver !== "function") return;

  const root = document.querySelector(".main-content");
  if (!root) return;

  searchObserver = new MutationObserver(() => {
    if (!searchDraft.query && !searchCommitted.query) return;
    scheduleSearchHighlightRefresh();
  });

  searchObserver.observe(root, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}

function scheduleSearchHighlightRefresh() {
  if (searchRefreshFrame) return;

  searchRefreshFrame = requestAnimationFrame(() => {
    searchRefreshFrame = null;
    refreshSearchHighlights();
  });
}

function refreshSearchHighlights() {
  const isDraft = isOpen && mode === "search";

  if (isDraft) {
    if (!searchDraft.query) return;

    const ranges = collectMatches(searchDraft.query);
    if (!ranges.length) {
      clearHighlights();
      return;
    }

    const index = Math.min(
      Math.max(searchDraft.index, 0),
      ranges.length - 1
    );

    searchDraft = { query: searchDraft.query, ranges, index };
    applyHighlights(ranges, index);
    return;
  }

  if (!searchCommitted.query || !searchCommitted.visible) return;

  const ranges = collectMatches(searchCommitted.query);
  if (!ranges.length) {
    clearHighlights();
    return;
  }

  const index = Math.min(
    Math.max(searchCommitted.index, 0),
    ranges.length - 1
  );

  searchCommitted.index = index;
  applyHighlights(ranges, index);
}

function findVisibleIndex(ranges) {
  const viewportBottom = window.innerHeight;
  let index = -1;

  for (let i = 0; i < ranges.length; i += 1) {
    const rect = ranges[i].getBoundingClientRect();
    if (!rect.width && !rect.height) continue;
    if (rect.bottom >= 0 && rect.top <= viewportBottom) {
      index = i;
      break;
    }
  }

  return index === -1 ? 0 : index;
}

function scrollToRange(range) {
  if (!range) return;

  const rect = range.getBoundingClientRect();
  if (!rect.width && !rect.height) return;

  const top =
    window.scrollY +
    rect.top -
    (window.innerHeight - rect.height) / 2;

  window.scrollTo({
    top: Math.max(0, top),
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

function runSearchDraft(query) {
  if (!query) {
    clearHighlights();
    searchDraft = { query: "", ranges: [], index: -1 };
    return;
  }

  const ranges = collectMatches(query);

  if (!ranges.length) {
    clearHighlights();
    searchDraft = { query, ranges, index: -1 };
    setMessage(`E486: Pattern not found: ${query}`, true);
    return;
  }

  const index = findVisibleIndex(ranges);
  searchDraft = { query, ranges, index };
  applyHighlights(ranges, index);
  scrollToRange(ranges[index]);
}

function cancelSearchDraft() {
  const session = searchSession;
  searchSession = null;
  searchDraft = { query: "", ranges: [], index: -1 };

  if (!session) {
    clearHighlights();
    return;
  }

  restoreCommittedSearch(
    session.previousQuery,
    session.previousIndex,
    session.scrollY,
    session.previousVisible
  );
}

function restoreCommittedSearch(query, index, scrollY, visible) {
  if (!query || !visible) {
    clearHighlights();
    window.scrollTo({ top: scrollY, behavior: "auto" });
    return;
  }

  const ranges = collectMatches(query);

  if (!ranges.length) {
    clearHighlights();
    window.scrollTo({ top: scrollY, behavior: "auto" });
    return;
  }

  const safeIndex = Math.min(Math.max(index, 0), ranges.length - 1);
  applyHighlights(ranges, safeIndex);
  window.scrollTo({ top: scrollY, behavior: "auto" });
}

function commitSearch() {
  const query = input.value;

  if (!query) {
    cancelSearchDraft();
    closeCommandLine({ commit: true });
    return;
  }

  const ranges = collectMatches(query);

  if (!ranges.length) {
    setMessage(`E486: Pattern not found: ${query}`, true);
    return;
  }

  const index =
    searchDraft.query === query && searchDraft.index >= 0
      ? searchDraft.index
      : findVisibleIndex(ranges);

  searchCommitted = { query, index, visible: true };
  searchDraft = { query, ranges, index };
  searchSession = null;
  applyHighlights(ranges, index);
  closeCommandLine({ commit: true });
  showToast(`/${query}`);
}

function stepSearch(direction) {
  if (!searchCommitted.query) {
    showToast("E35: No previous regular expression");
    return;
  }

  const ranges = collectMatches(searchCommitted.query);

  if (!ranges.length) {
    clearHighlights();
    showToast(`E486: Pattern not found: ${searchCommitted.query}`);
    return;
  }

  let index = searchCommitted.index;
  if (index < 0 || index >= ranges.length) {
    index = direction > 0 ? -1 : 0;
  }

  let wrapped = false;

  if (direction > 0) {
    index += 1;
    if (index >= ranges.length) {
      index = 0;
      wrapped = true;
    }
  } else {
    index -= 1;
    if (index < 0) {
      index = ranges.length - 1;
      wrapped = true;
    }
  }

  searchCommitted.index = index;
  searchCommitted.visible = true;
  applyHighlights(ranges, index);
  scrollToRange(ranges[index]);

  if (wrapped) {
    showToast(
      direction > 0
        ? "search hit BOTTOM, continuing at TOP"
        : "search hit TOP, continuing at BOTTOM"
    );
  }
}

/**
 * Moves to the next committed search match.
 */
export function searchNext() {
  stepSearch(1);
}

/**
 * Moves to the previous committed search match.
 */
export function searchPrevious() {
  stepSearch(-1);
}

/**
 * Clears search highlights while keeping the last search available for n/N.
 */
export function clearSearchHighlights() {
  clearHighlights();
  searchCommitted.visible = false;
  showToast("search highlights cleared");
}

// The Help Dialog opens the command line through this event so the two modules
// do not need to import each other.
window.addEventListener(OPEN_COMMAND_LINE_EVENT, () => {
  openCommandLine();
});
