"use strict";

import { domGenerator } from "./domGenerator.js";

const DESKTOP_QUERY = "(hover: hover) and (pointer: fine)";
const EXIT_MS = 700;
const REDUCED_EXIT_MS = 140;
const NOTE_ID = "intro-red-pill-note";
const TITLE_TEXT = "So What is it Neo?";
const BLUE_LINE =
  "> BLUE PILL — the story whole and immediate. No typing.";
const RED_LINE =
  "> RED PILL — the story as it is lived: typed, with the diff, with the keys.";
const SR_COPY =
  "Take the blue pill for the whole story immediately, with no typing at all. " +
  "Take the red pill for the story typed out as you read, including the code diff and the keyboard layer.";

const GLYPHS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789XYZ<>/\\|+=*";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Shows the Intro Gate and resolves once the visitor has chosen a mode.
 * The gate is not persisted: every page load asks again.
 * Presentation (ADR 0005): a Matrix terminal scene — code rain behind a
 * skippable typed transcript, pills as blue/red coloured text. Mode
 * semantics are unchanged from ADR 0003.
 * @returns {Promise<"simple"|"rabbit">}
 */
export function showIntroGate() {
  return new Promise((resolve) => {
    const desktopQuery = window.matchMedia(DESKTOP_QUERY);
    const reducedMotion = prefersReducedMotion();
    let settled = false;

    // --- Rain canvas (Matrix code rain, gate only) ---
    const rain = domGenerator.createTag("canvas", "", {
      className: "intro-gate__rain",
      attrs: { "aria-hidden": "true" },
    });

    // --- Transcript visuals (aria-hidden; SR gets the static copy below) ---
    const titleText = domGenerator.createTag("span", TITLE_TEXT, {
      className: "intro-sr-only",
    });
    const titleTyped = domGenerator.createTag("span", "", {
      className: "intro-typed",
      attrs: { "aria-hidden": "true" },
    });
    const cursor = domGenerator.createTag("span", "", {
      className: "intro-cursor",
      attrs: { "aria-hidden": "true" },
    });

    const title = domGenerator.createTag(
      "h1",
      [titleText, titleTyped],
      {
        className: "intro-title",
        attrs: { id: "intro-title" },
      }
    );

    const copy = domGenerator.createTag("p", SR_COPY, {
      className: "intro-sr-only",
      attrs: { id: "intro-copy" },
    });

    function transcriptLine(text, className) {
      const typed = domGenerator.createTag("span", "", {
        className: "intro-typed",
      });
      const line = domGenerator.createTag("p", [typed], { className });
      return { line, typed, text };
    }

    const blueLine = transcriptLine(BLUE_LINE, "intro-line intro-line--blue");
    const redLine = transcriptLine(RED_LINE, "intro-line intro-line--red");

    const transcript = domGenerator.createTag(
      "div",
      [blueLine.line, redLine.line],
      {
        className: "intro-transcript",
        attrs: { "aria-hidden": "true" },
      }
    );

    const bluePill = domGenerator.createTag("button", "[ BLUE PILL ]", {
      className: "pill pill--blue",
      attrs: { type: "button", "aria-label": "Blue pill" },
    });

    const redPill = domGenerator.createTag("button", "[ RED PILL ]", {
      className: "pill pill--red",
      attrs: { type: "button", "aria-label": "Red pill" },
    });

    const note = domGenerator.createTag("span", "ACCESS DENIED // DESKTOP ONLY", {
      className: "intro-pill-note",
      attrs: { id: NOTE_ID },
    });

    const redPillWrap = domGenerator.createTag("div", [redPill, note], {
      className: "intro-pill-wrap",
    });

    const pills = domGenerator.createTag("div", [bluePill, redPillWrap], {
      className: "intro-pills",
    });

    const hint = domGenerator.createTag("p", "PRESS B / R TO CHOOSE", {
      className: "intro-hint",
      attrs: { "aria-hidden": "true" },
    });

    const panel = domGenerator.createTag(
      "div",
      [title, copy, transcript, pills, hint],
      {
        className: "intro-panel",
      }
    );

    const gate = domGenerator.createTag("div", [rain, panel], {
      className: "intro-gate",
      attrs: {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "intro-title",
        "aria-describedby": "intro-copy",
      },
    });

    function isDesktopCapable() {
      return desktopQuery.matches;
    }

    function syncRedPill() {
      const available = isDesktopCapable();
      redPill.setAttribute("aria-disabled", String(!available));
      if (available) {
        redPill.removeAttribute("aria-describedby");
        note.hidden = true;
      } else {
        redPill.setAttribute("aria-describedby", NOTE_ID);
        note.hidden = false;
      }
    }

    // --- Code rain ---
    const rainCtx = reducedMotion ? null : rain.getContext?.("2d");
    let rainFrame = null;
    let rainLast = 0;
    let drops = [];
    let columns = 0;
    let fontSize = 16;

    function sizeRain() {
      if (!rainCtx) return;
      const coarse = window.matchMedia("(hover: none)").matches;
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);
      const rect = gate.getBoundingClientRect();
      rain.width = Math.max(1, Math.round(rect.width * dpr));
      rain.height = Math.max(1, Math.round(rect.height * dpr));
      rainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fontSize = rect.width < 600 ? 14 : 16;
      const step = coarse ? 24 : fontSize;
      columns = Math.max(1, Math.floor(rect.width / step));
      drops = Array.from({ length: columns }, () => ({
        x: Math.floor(Math.random() * columns) * step,
        y: Math.random() * rect.height,
        speed: 0.6 + Math.random() * 1.4,
      }));
      rainCtx.fillStyle = "#030503";
      rainCtx.fillRect(0, 0, rect.width, rect.height);
    }

    function drawRain(timestamp) {
      if (!rainCtx || settled) return;
      rainFrame = requestAnimationFrame(drawRain);
      if (timestamp - rainLast < 40) return; // ~25fps: film-like, cheap
      rainLast = timestamp;

      const rect = gate.getBoundingClientRect();
      rainCtx.fillStyle = "rgba(3, 5, 3, 0.14)";
      rainCtx.fillRect(0, 0, rect.width, rect.height);
      rainCtx.font = `${fontSize}px "IBM Plex Mono", monospace`;

      for (const drop of drops) {
        const glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        rainCtx.fillStyle =
          Math.random() < 0.06 ? "#a7f3c9" : "#1fae4a";
        rainCtx.fillText(glyph, drop.x, drop.y);
        drop.y += fontSize * drop.speed;
        if (drop.y > rect.height && Math.random() > 0.97) {
          drop.y = -fontSize;
          drop.x =
            Math.floor(Math.random() * columns) *
            (window.matchMedia("(hover: none)").matches ? 24 : fontSize);
        }
      }
    }

    function startRain() {
      if (!rainCtx) return;
      sizeRain();
      cancelAnimationFrame(rainFrame);
      rainFrame = requestAnimationFrame(drawRain);
    }

    function stopRain() {
      cancelAnimationFrame(rainFrame);
      rainFrame = null;
    }

    function onVisibilityChange() {
      if (document.hidden) stopRain();
      else if (!settled) startRain();
    }

    // --- Typed transcript (skippable, never gates input) ---
    const typingLines = [
      { el: titleTyped, text: TITLE_TEXT, host: title },
      { el: blueLine.typed, text: BLUE_LINE, host: blueLine.line },
      { el: redLine.typed, text: RED_LINE, host: redLine.line },
    ];
    let typingTimer = null;
    let typingDone = false;
    let userInteracted = false;

    function finishTyping() {
      if (typingDone) return;
      typingDone = true;
      clearTimeout(typingTimer);
      typingTimer = null;
      for (const { el, text } of typingLines) el.textContent = text;
      cursor.remove();
      gate.classList.add("intro-gate--typed");
      if (!userInteracted && !settled) bluePill.focus();
    }

    function skipTyping() {
      userInteracted = true;
      finishTyping();
    }

    function typeLines(index, charIndex) {
      if (typingDone || settled) return;
      if (index >= typingLines.length) {
        finishTyping();
        return;
      }
      const current = typingLines[index];
      current.host.appendChild(cursor);
      if (charIndex < current.text.length) {
        current.el.textContent = current.text.slice(0, charIndex + 1);
        typingTimer = setTimeout(
          () => typeLines(index, charIndex + 1),
          charIndex === 0 ? 160 : 11
        );
      } else {
        typingTimer = setTimeout(() => typeLines(index + 1, 0), 140);
      }
    }

    function teardown() {
      stopRain();
      clearTimeout(typingTimer);
      window.removeEventListener("resize", sizeRain);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (desktopQuery.removeEventListener) {
        desktopQuery.removeEventListener("change", syncRedPill);
      } else if (desktopQuery.removeListener) {
        desktopQuery.removeListener(syncRedPill);
      }
    }

    function closeGate(mode) {
      gate.classList.add(
        "intro-gate--leaving",
        mode === "rabbit" ? "intro-gate--exit-rabbit" : "intro-gate--exit-simple"
      );
      teardown();

      setTimeout(() => {
        gate.remove();
        document.body.classList.remove("intro-open");
        resolve(mode);
      }, reducedMotion ? REDUCED_EXIT_MS : EXIT_MS);
    }

    function choose(mode) {
      if (settled) return;
      settled = true;
      closeGate(mode);
    }

    bluePill.addEventListener("click", () => choose("simple"));

    redPill.addEventListener("click", (event) => {
      if (!isDesktopCapable()) {
        event.preventDefault();
        return;
      }
      choose("rabbit");
    });

    gate.addEventListener("pointerdown", () => {
      if (!typingDone) skipTyping();
    });

    gate.addEventListener("focusin", () => {
      // No autofocus happens while typing, so any focus here is the
      // visitor's own — it skips the sequence (ADR 0005).
      if (!typingDone) skipTyping();
    });

    // Keep keyboard focus inside the gate while it is the only thing on
    // screen; B/R choose directly, any other key skips the typing.
    gate.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        if (!typingDone) skipTyping();
        const focusables = [bluePill, redPill];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (settled || event.ctrlKey || event.metaKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === "b") {
        skipTyping();
        choose("simple");
      } else if (key === "r") {
        skipTyping();
        if (isDesktopCapable()) choose("rabbit");
      } else if (!typingDone && event.key.length === 1) {
        skipTyping();
      }
    });

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", syncRedPill);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(syncRedPill);
    }

    syncRedPill();

    document.body.classList.add("intro-open");
    document.body.appendChild(gate);

    if (reducedMotion) {
      finishTyping();
      requestAnimationFrame(() => bluePill.focus());
    } else {
      window.addEventListener("resize", sizeRain);
      document.addEventListener("visibilitychange", onVisibilityChange);
      startRain();
      typeLines(0, 0);
    }
  });
}
