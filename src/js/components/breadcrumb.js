/**
 * Breadcrumb — editorial navigation trail
 */
import { el } from '../utils/dom.js';

/**
 * Render a breadcrumb trail.
 * @param {Array<{label: string, href?: string}>} crumbs
 * @returns {HTMLElement}
 */
export function renderBreadcrumb(crumbs) {
  const items = crumbs.map((crumb, i) => {
    const isLast = i === crumbs.length - 1;
    if (isLast) {
      return el('span', { class: 'breadcrumb__current' }, crumb.label);
    }
    return el('a', { href: crumb.href, class: 'breadcrumb__link' }, crumb.label);
  });

  const children = [];
  items.forEach((item, i) => {
    children.push(item);
    if (i < items.length - 1) {
      children.push(el('span', { class: 'breadcrumb__sep', html: '&rsaquo;' }));
    }
  });

  return el('nav', { class: 'breadcrumb', 'aria-label': 'Breadcrumb' }, ...children);
}
