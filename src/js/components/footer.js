/**
 * Footer — editorial minimal with grouped link columns
 */
import { el, qs } from '../utils/dom.js';

const LINK_GROUPS = [
  {
    heading: 'Shop',
    links: [
      { label: 'Create Your Design', href: '/customize/' },
      { label: 'Track Order', href: '/orders/track/' },
    ],
  },
  {
    heading: 'Help',
    links: [
      { label: 'FAQ', href: '/faq/' },
      { label: 'Contact', href: '/contact/' },
      { label: 'Shipping', href: '/shipping/' },
      { label: 'Returns', href: '/returns/' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy/' },
      { label: 'Terms', href: '/terms/' },
    ],
  },
  {
    heading: 'Connect',
    links: [
      { label: 'christinmorton.com', href: 'https://christinmorton.com' },
      { label: 'Instagram', href: '#' },
      { label: 'TikTok', href: '#' },
      { label: 'Etsy', href: '#' },
    ],
  },
];

export function renderFooter(containerSelector) {
  const container = qs(containerSelector);
  if (!container) return;

  const year = new Date().getFullYear();
  const isExternal = (href) => href.startsWith('http') || href === '#';

  // Brand column
  const brand = el('div', { class: 'site-footer__brand-col' },
    el('div', { class: 'site-footer__brand' }, 'Christin Ink Ideas'),
    el('p', { class: 'site-footer__tagline' }, 'Your photo. Your story. Wearable art.'),
  );

  // Link columns
  const columns = el('div', { class: 'site-footer__columns' },
    ...LINK_GROUPS.map(group =>
      el('div', { class: 'site-footer__column' },
        el('h4', { class: 'site-footer__column-heading' }, group.heading),
        el('nav', { class: 'site-footer__column-links' },
          ...group.links.map(l => {
            const attrs = { href: l.href, class: 'site-footer__link' };
            if (isExternal(l.href)) { attrs.target = '_blank'; attrs.rel = 'noopener noreferrer'; }
            return el('a', attrs, l.label);
          })
        )
      )
    )
  );

  const copy = el('p', { class: 'site-footer__copy' }, `\u00A9 ${year} Christin Ink Ideas`);
  const demo = el('p', { class: 'site-footer__demo' }, 'This is a demo project \u2014 not a live store (yet).');

  const inner = el('div', { class: 'site-footer__inner' }, brand, columns, copy, demo);
  container.appendChild(el('footer', { class: 'site-footer' }, inner));
}
