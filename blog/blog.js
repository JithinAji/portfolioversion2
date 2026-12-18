"use strict";

import { BRAND_ICON_PATH } from "../utils/brandIconData.js";
import { domGenerator } from "../utils/domGenerator.js";
import { openSettings } from "../utils/settingsManager.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Creates an SVG namespace element with attributes and optional children.
 * @param {string} tagName
 * @param {Object} [attrs={}]
 * @param {SVGElement[]} [children=[]]
 * @returns {SVGElement}
 */
function createSvgElement(tagName, attrs = {}, children = []) {
  const element = document.createElementNS(SVG_NS, tagName);
  domGenerator.addAttribute(element, attrs);
  children.forEach((child) => element.appendChild(child));
  return element;
}

/**
 * Draws the portfolio brand icon into every placeholder on the page. The
 * placeholder keeps its text fallback if this module never runs.
 */
function mountBrandIcons() {
  document.querySelectorAll("[data-brand-icon]").forEach((slot) => {
    const svg = createSvgElement(
      "svg",
      {
        xmlns: SVG_NS,
        viewBox: "0 0 208 211",
        class: "brand-icon-svg",
        "aria-hidden": "true",
        focusable: "false",
      },
      [
        createSvgElement("rect", {
          x: "5",
          y: "5",
          width: "198",
          height: "201",
          rx: "16",
          class: "brand-bg",
          fill: "var(--theme-bg, #0d0d0d)",
          stroke: "currentColor",
          "stroke-width": "10",
        }),
        createSvgElement("path", {
          class: "brand-glyph",
          d: BRAND_ICON_PATH,
          fill: "currentColor",
        }),
      ]
    );

    slot.appendChild(svg);
  });
}

mountBrandIcons();

/**
 * Opens the shared Settings Dialog (Preset Themes + Custom Colors) from the
 * blog navbar gear. It reads and writes the same `portfolio-theme` storage
 * the portfolio uses, so a Theme chosen here applies on both.
 */
function mountSettingsButtons() {
  document.querySelectorAll("[data-open-settings]").forEach((button) => {
    button.addEventListener("click", () => openSettings());
  });
}

mountSettingsButtons();
