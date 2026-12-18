"use strict";

import THEMES from "../data/themes.json";
import { domGenerator } from "./domGenerator.js";

const STORAGE_KEY = "portfolio-theme";
const THEME_CHANGE_EVENT = "portfolio:themechange";

// ─── Apply Theme ──────────────────────────────────────────────────────────────

function applyTheme(bg, fg) {
  document.documentElement.style.setProperty("--theme-bg", bg);
  document.documentElement.style.setProperty("--theme-fg", fg);
  domGenerator.applyStyle(document.body, {
    backgroundColor: bg,
    color: fg,
  });
}

function saveTheme(bg, fg) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ bg, fg }));

  window.dispatchEvent(
    new CustomEvent(THEME_CHANGE_EVENT, { detail: { bg, fg } })
  );
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function loadSavedTheme() {
  const saved = getSavedTheme();
  if (saved) {
    applyTheme(saved.bg, saved.fg);
    return saved;
  }
  return null;
}

// ─── Build Settings Dialog ────────────────────────────────────────────────────

function buildDialog() {
  // ── Title bar ──
  const titleText = domGenerator.createTag("span", "[ SETTINGS ]", {
    className: "settings-title",
  });

  const closeBtn = domGenerator.createTag("button", "✕", {
    className: "settings-close",
    attrs: { "aria-label": "Close settings" },
  });

  const titleBar = domGenerator.createTag("div", [titleText, closeBtn], {
    className: "settings-titlebar",
  });

  // ── Preset themes ──
  const presetsLabel = domGenerator.createTag("div", "> PRESET THEMES", {
    className: "settings-section-label",
  });

  const swatches = THEMES.map((theme) => {
    const swatch = domGenerator.createTag("button", theme.label, {
      className: "settings-swatch",
      style: {
        backgroundColor: theme.bg,
        color: theme.fg,
      },
      attrs: {
        "data-theme-id": theme.id,
        title: theme.label,
      },
    });

    swatch.addEventListener("click", () => {
      applyTheme(theme.bg, theme.fg);
      saveTheme(theme.bg, theme.fg);
      // Update active bg/fg pickers to reflect
      bgPicker.value = theme.bg;
      fgPicker.value = theme.fg;
      setActiveSwatch(theme.bg, theme.fg);
    });

    return swatch;
  });

  const presetsGrid = domGenerator.createTag("div", swatches, {
    className: "settings-presets",
  });

  function setActiveSwatch(bg, fg) {
    presetsGrid
      .querySelectorAll(".settings-swatch")
      .forEach((s) => domGenerator.removeClass(s, "active"));

    const match = THEMES.find((t) => t.bg === bg && t.fg === fg);
    if (!match) return;

    const activeSwatch = presetsGrid.querySelector(
      `[data-theme-id="${match.id}"]`
    );
    if (activeSwatch) domGenerator.addClass(activeSwatch, "active");
  }

  const presetsSection = domGenerator.createTag(
    "div",
    [presetsLabel, presetsGrid],
    { className: "settings-section" }
  );

  // ── Custom colors ──
  const customLabel = domGenerator.createTag("div", "> CUSTOM COLORS", {
    className: "settings-section-label",
  });

  // Helper to build a color row
  function makeColorRow(label, pickerId, defaultColor) {
    const lbl = domGenerator.createTag("label", label, {
      className: "settings-color-label",
      attrs: { for: pickerId },
    });

    const picker = domGenerator.createTag("input", "", {
      className: "settings-color-picker",
      attrs: {
        type: "color",
        id: pickerId,
        value: defaultColor,
      },
    });

    const row = domGenerator.createTag("div", [lbl, picker], {
      className: "settings-color-row",
    });

    return { row, picker };
  }

  // Read current theme or fall back to defaults
  const saved = (() => {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  })();

  const currentBg = saved?.bg ?? THEMES[0]?.bg ?? "#0d0d0d";
  const currentFg = saved?.fg ?? THEMES[0]?.fg ?? "#33ff33";

  const { row: bgRow, picker: bgPicker } = makeColorRow(
    "BACKGROUND  ",
    "settings-bg-picker",
    currentBg
  );
  const { row: fgRow, picker: fgPicker } = makeColorRow(
    "TEXT COLOR  ",
    "settings-fg-picker",
    currentFg
  );

  const applyCustomBtn = domGenerator.createTag("button", "[ APPLY ]", {
    className: "settings-apply-btn",
  });

  applyCustomBtn.addEventListener("click", () => {
    const bg = bgPicker.value;
    const fg = fgPicker.value;
    applyTheme(bg, fg);
    saveTheme(bg, fg);
  });

  const colorRows = domGenerator.createTag(
    "div",
    [bgRow, fgRow, applyCustomBtn],
    { className: "settings-color-rows" }
  );

  const customSection = domGenerator.createTag(
    "div",
    [customLabel, colorRows],
    { className: "settings-section" }
  );

  // ── Assemble dialog ──
  const dialog = domGenerator.createTag(
    "div",
    [titleBar, presetsSection, customSection],
    {
      className: "settings-dialog",
      attrs: {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "Settings",
      },
    }
  );

  const backdrop = domGenerator.createTag("div", dialog, {
    className: "settings-backdrop",
  });

  const offTheme = onThemeChange(({ bg, fg }) => {
    bgPicker.value = bg;
    fgPicker.value = fg;
    setActiveSwatch(bg, fg);
  });

  // ── Close behaviour ──
  let closed = false;

  function closeDialog() {
    if (closed) return;
    closed = true;
    offTheme();
    document.removeEventListener("keydown", onEsc);
    domGenerator.removeClass(backdrop, "open");
    setTimeout(() => backdrop.remove(), 280);
  }

  closeBtn.addEventListener("click", closeDialog);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeDialog();
  });
  function onEsc(e) {
    if (e.key === "Escape") closeDialog();
  }
  document.addEventListener("keydown", onEsc);

  // Highlight the currently active preset on open.
  requestAnimationFrame(() => {
    const theme = saved ?? THEMES[0];
    if (theme) setActiveSwatch(theme.bg, theme.fg);
  });

  return backdrop;
}

// ─── Preset Theme API ─────────────────────────────────────────────────────────

function getPresetThemes() {
  return THEMES;
}

function findPresetTheme(name) {
  const key = String(name ?? "").trim().toLowerCase();
  if (!key) return null;

  return (
    THEMES.find(
      (theme) =>
        theme.id.toLowerCase() === key ||
        theme.label.toLowerCase() === key
    ) ?? null
  );
}

function getCurrentPresetTheme() {
  const saved = getSavedTheme();
  if (!saved) return THEMES[0] ?? null;

  return (
    THEMES.find(
      (theme) => theme.bg === saved.bg && theme.fg === saved.fg
    ) ?? null
  );
}

function applyPresetTheme(theme) {
  if (!theme) return null;

  applyTheme(theme.bg, theme.fg);
  saveTheme(theme.bg, theme.fg);
  return theme;
}

function cyclePresetTheme(step = 1) {
  if (!THEMES.length) return null;

  const direction = step < 0 ? -1 : 1;
  const current = getSavedTheme();
  let index = direction > 0 ? -1 : 0;

  if (current) {
    const match = THEMES.findIndex(
      (theme) => theme.bg === current.bg && theme.fg === current.fg
    );

    if (match !== -1) {
      index = match;
    }
  }

  const nextIndex = (index + direction + THEMES.length) % THEMES.length;

  return applyPresetTheme(THEMES[nextIndex]);
}

function onThemeChange(callback) {
  if (typeof callback !== "function") return () => {};

  const handler = (event) => callback(event.detail);
  window.addEventListener(THEME_CHANGE_EVENT, handler);

  return () => window.removeEventListener(THEME_CHANGE_EVENT, handler);
}

// ─── Public API ───────────────────────────────────────────────────────────────

function openSettings() {
  const existing = document.querySelector(".settings-backdrop");
  if (existing) return; // already open

  const backdrop = buildDialog();
  document.body.appendChild(backdrop);

  // Trigger open animation on next frame
  requestAnimationFrame(() => {
    requestAnimationFrame(() => domGenerator.addClass(backdrop, "open"));
  });
}

export {
  openSettings,
  loadSavedTheme,
  getSavedTheme,
  getPresetThemes,
  findPresetTheme,
  getCurrentPresetTheme,
  applyPresetTheme,
  cyclePresetTheme,
  onThemeChange,
};
