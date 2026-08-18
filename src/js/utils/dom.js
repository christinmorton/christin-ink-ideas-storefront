/**
 * DOM utility helpers
 */

/** querySelector shorthand */
export const qs = (selector, parent = document) => parent.querySelector(selector);

/** querySelectorAll shorthand — returns real array */
export const qsa = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/**
 * Create an HTML element with attributes and children.
 *
 * @param {string} tag - Tag name (e.g. 'div', 'a', 'img')
 * @param {Object} [attrs] - Attribute key/value pairs. Special keys:
 *   - `class` or `className`: sets className
 *   - `dataset`: sets data-* attributes
 *   - `on*`: event listeners (e.g. onClick)
 *   - `html`: sets innerHTML directly
 * @param  {...(string|Node)} children - Text or child nodes
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class' || key === 'className') {
      element.className = value;
    } else if (key === 'dataset') {
      Object.assign(element.dataset, value);
    } else if (key === 'html') {
      element.innerHTML = value;
    } else if (key.startsWith('on') && typeof value === 'function') {
      element.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value !== false && value != null) {
      element.setAttribute(key, value);
    }
  }

  for (const child of children) {
    if (typeof child === 'string') {
      element.appendChild(document.createTextNode(child));
    } else if (child instanceof Node) {
      element.appendChild(child);
    }
  }

  return element;
}
