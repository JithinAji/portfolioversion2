"use strict";

import TypeIt from "@jithinaji/typeit";
import { domGenerator } from "./domGenerator.js";

const TYPING_STORAGE_KEY = "portfolio-typing";
const TYPING_CHANGE_EVENT = "portfolio:typingchange";

// Keys that belong to the keyboard layer and must not advance the story.
const RESERVED_CONTINUE_KEYS = new Set([
  "h",
  "?",
  "/",
  ":",
  "n",
  "N",
  "j",
  "k",
  "g",
  "G",
  "q",
  "Tab",
  "Escape",
  "Esc",
]);

function loadTypingPreference() {
  try {
    const saved = localStorage.getItem(TYPING_STORAGE_KEY);
    if (saved === null) return true;
    return saved === "true";
  } catch {
    return true;
  }
}

let typingEnabled = loadTypingPreference();
const activeSessions = new Set();

/**
 * Whether the typing animation is currently enabled.
 * @returns {boolean}
 */
export function isTypingEnabled() {
  return typingEnabled;
}

/**
 * Enables or disables the typing animation. Disabling flushes any in-flight
 * line immediately and persists the preference across reloads.
 * @param {boolean} enabled
 * @returns {boolean} The resulting state
 */
export function setTypingEnabled(enabled) {
  const next = Boolean(enabled);
  if (next === typingEnabled) return typingEnabled;

  typingEnabled = next;

  try {
    localStorage.setItem(TYPING_STORAGE_KEY, String(next));
  } catch {
    // Storage may be unavailable (private mode, blocked cookies).
  }

  if (!next) {
    Array.from(activeSessions).forEach((session) => session.flush());
  }

  window.dispatchEvent(
    new CustomEvent(TYPING_CHANGE_EVENT, { detail: { enabled: next } })
  );

  return typingEnabled;
}

/**
 * Subscribes to typing preference changes.
 * @param {(enabled: boolean) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export function onTypingChange(callback) {
  if (typeof callback !== "function") return () => {};

  const handler = (event) => callback(event.detail.enabled);
  window.addEventListener(TYPING_CHANGE_EVENT, handler);

  return () => window.removeEventListener(TYPING_CHANGE_EVENT, handler);
}

/**
 * Types text into an element using TypeIt, returning a Promise that resolves
 * when the animation is complete. When typing is disabled the text is written
 * immediately.
 * @param {HTMLElement} element - Target element to type into
 * @param {string} text - Text to type
 * @param {number} [speed=40] - Base typing speed in ms per character
 * @param {number} [variation=15] - Random speed variation in ms
 * @returns {Promise<void>}
 */
export function typeAsync(element, text, speed = 20, variation = 5) {
  if (!typingEnabled) {
    element.textContent = text;
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const typer = new TypeIt({
      element,
      typingSpeed: speed,
      speedVariation: variation,
      autoScroll: true,
    });

    let settled = false;

    function settle() {
      if (settled) return;
      settled = true;
      activeSessions.delete(session);
      resolve();
    }

    const session = {
      flush() {
        if (settled) return;

        clearTimeout(typer.timer);
        typer.timer = null;
        typer.queue.length = 0;
        typer.isTyping = false;

        if (typer.observer) {
          typer.observer.disconnect();
          typer.observer = null;
        }

        element.textContent = text;
        settle();
      },
    };

    activeSessions.add(session);

    typer.on("complete", settle);
    typer.type(text);
  });
}

/**
 * Sequentially types plain text and link segments into a parent element.
 * Each segment is either a string or `{ text, href }`.
 * @param {HTMLElement} container - Parent element to receive typed child nodes
 * @param {Array<string|{text: string, href: string}>} segments
 * @returns {Promise<void>}
 */
export async function typeSegments(container, segments) {
  for (const segment of segments) {
    const isLink = typeof segment !== "string" && Boolean(segment?.href);
    const text = typeof segment === "string" ? segment : segment.text;
    const node = domGenerator.createTag(
      isLink ? "a" : "span",
      "",
      isLink
        ? {
          className: "terminal-link",
          attrs: {
            href: segment.href,
            target: "_blank",
            rel: "noopener noreferrer",
          },
        }
        : undefined
    );

    container.appendChild(node);
    await typeAsync(node, text, 35, 15);
  }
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

function isReservedContinueKey(event) {
  if (event.metaKey || event.altKey || event.ctrlKey) return true;
  if (
    ["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(event.key)
  ) {
    return true;
  }
  return RESERVED_CONTINUE_KEYS.has(event.key);
}

/**
 * Appends a blinking "press any key" prompt to the body and resolves when
 * the user presses a key or clicks anywhere. Keys owned by the keyboard layer
 * and clicks inside overlays do not count as continuing.
 * @param {HTMLElement} container - Element to append the prompt to
 * @returns {Promise<void>}
 */
export function waitUserContinue(container) {
  return new Promise((resolve) => {
    const prompt = domGenerator.createTag(
      "div",
      "[ Press any key or tap to continue ]"
    );
    domGenerator.addClass(prompt, "prompt");
    container.appendChild(prompt);
    prompt.scrollIntoView({ behavior: "smooth", block: "nearest" });

    const onContinue = (event) => {
      if (
        document.querySelector(
          ".footer-bar.command-open, .settings-backdrop.open, .biodata-backdrop.open, .help-backdrop.open"
        )
      ) {
        return;
      }

      if (event.type === "keydown") {
        if (isTypingTarget(event.target) || isReservedContinueKey(event)) {
          return;
        }
      } else if (
        event.target instanceof Element &&
        event.target.closest(
          ".footer-bar, .candidate-strip, .command-toast, .settings-backdrop, .biodata-backdrop, .help-backdrop"
        )
      ) {
        return;
      }

      window.removeEventListener("keydown", onContinue);
      window.removeEventListener("click", onContinue);
      prompt.remove();
      resolve();
    };

    setTimeout(() => {
      window.addEventListener("keydown", onContinue);
      window.addEventListener("click", onContinue);
    }, 100);
  });
}
