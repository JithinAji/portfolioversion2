"use strict";

/**
 * Creates a DOM element with optional content and configuration.
 * @param {string} tagName - HTML tag name (e.g. 'div', 'p', 'span')
 * @param {string|Node|Node[]} [content=""] - Text content or child node(s)
 * @param {Object} [options={}] - Optional configuration (className, style, attributes)
 * @returns {HTMLElement}
 */
let createTag = function (tagName, content = "", options = {}) {
  let element = document.createElement(tagName);

  if (content !== undefined && content !== null && content !== "") {
    if (typeof content === "string" || typeof content === "number") {
      element.textContent = String(content);
    } else if (content instanceof Node) {
      element.appendChild(content);
    } else if (Array.isArray(content)) {
      content.forEach((child) => {
        if (child instanceof Node) element.appendChild(child);
      });
    }
  }

  if (options.className || options.class) {
    addClass(element, options.className || options.class);
  }

  if (options.style) {
    applyStyle(element, options.style);
  }

  if (options.attributes || options.attrs) {
    addAttribute(element, options.attributes || options.attrs);
  }

  return element;
};

/**
 * Updates class names on an element via `classList.add` or `classList.remove`.
 * @param {Element} element
 * @param {"add"|"remove"} action
 * @param {...(string|string[])} classNames
 */
function updateClasses(element, action, ...classNames) {
  if (!(element instanceof Element)) return;

  const classes = classNames
    .flat()
    .flatMap((c) => (typeof c === "string" ? c.trim().split(/\s+/) : c))
    .filter(Boolean);

  if (classes.length > 0) {
    element.classList[action](...classes);
  }
}

/**
 * Adds one or more class names to an element.
 * @param {Element} element
 * @param {...(string|string[])} classNames
 */
let addClass = function (element, ...classNames) {
  updateClasses(element, "add", ...classNames);
};

/**
 * Removes one or more class names from an element.
 * @param {Element} element
 * @param {...(string|string[])} classNames
 */
let removeClass = function (element, ...classNames) {
  updateClasses(element, "remove", ...classNames);
};

/**
 * Applies styles to an element using an object or key-value pair.
 * @param {Element} element
 * @param {Object|string} styleAttr - Style object (e.g. { color: 'red' }) or property name
 * @param {string} [value] - Style value if styleAttr is a string property
 */
let applyStyle = function (element, styleAttr, value) {
  if (element instanceof Element && styleAttr) {
    if (typeof styleAttr === "object") {
      Object.assign(element.style, styleAttr);
    } else if (typeof styleAttr === "string" && value !== undefined) {
      element.style[styleAttr] = value;
    }
  }
};

/**
 * Sets one or more attributes on an element. Omitted, `null`, or `undefined`
 * values set an empty string (`""`) so valueless HTML attributes work.
 * @param {Element} element
 * @param {Object|string} attr - Attribute name or key-value object of attributes
 * @param {string} [value=""] - Attribute value if attr is a string
 */
let addAttribute = function (element, attr, value) {
  if (element instanceof Element && attr) {
    if (typeof attr === "object") {
      for (const [key, val] of Object.entries(attr)) {
        element.setAttribute(key, val ?? "");
      }
    } else if (typeof attr === "string") {
      element.setAttribute(attr, value ?? "");
    }
  }
};

let domGenerator = {
  createTag,
  addClass,
  removeClass,
  applyStyle,
  addAttribute,
};

export { domGenerator };
export default domGenerator;
