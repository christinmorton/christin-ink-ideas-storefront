/**
 * Homepage — landing page for custom photo apparel
 */
import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { showToast } from './components/toast.js';
import { el, qs } from './utils/dom.js';
import { formatPrice } from './utils/format.js';
import { GARMENTS } from './data/garments.js';

document.addEventListener('DOMContentLoaded', () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  renderStepIcons();
  renderProductCards();
  renderTrustIcons();
  bindNewsletter();
});

// ============================================
// How It Works step icons
// ============================================
function renderStepIcons() {
  const icons = {
    'step-icon-1': '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    'step-icon-2': '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>',
    'step-icon-3': '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  };

  for (const [id, svg] of Object.entries(icons)) {
    const el = qs(`#${id}`);
    if (el) el.innerHTML = svg;
  }
}

// ============================================
// Product showcase cards
// ============================================
function renderProductCards() {
  const grid = qs('#product-cards');
  if (!grid) return;

  for (const [key, garment] of Object.entries(GARMENTS)) {
    const card = el('a', { href: '/customize/', class: 'product-showcase-card' },
      el('div', { class: 'product-showcase-card__icon', html: garmentSvg(key) }),
      el('h3', { class: 'product-showcase-card__name' }, garment.label),
      el('p', { class: 'product-showcase-card__desc' }, garment.description),
      el('span', { class: 'product-showcase-card__price' }, `From ${formatPrice(garment.price)}`),
    );
    grid.appendChild(card);
  }
}

function garmentSvg(type) {
  switch (type) {
    case 'hoodie':
      return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2"><path d="M30 15 L15 30 L5 25 L10 50 L22 45 L22 85 L78 85 L78 45 L90 50 L95 25 L85 30 L70 15 Z"/><path d="M30 15 Q50 30 70 15" stroke-dasharray="3,2"/><path d="M42 15 Q50 45 58 15" stroke-width="1.5"/><ellipse cx="50" cy="10" rx="12" ry="6"/></svg>';
    case 'sweatshirt':
      return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2"><path d="M30 15 L18 28 L8 23 L12 45 L24 40 L24 85 L76 85 L76 40 L88 45 L92 23 L82 28 L70 15 Z"/><path d="M30 15 Q50 28 70 15" stroke-dasharray="3,2"/></svg>';
    default:
      return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2"><path d="M30 15 L20 25 L10 20 L15 40 L25 35 L25 85 L75 85 L75 35 L85 40 L90 20 L80 25 L70 15 Z"/><path d="M30 15 Q50 30 70 15" stroke-dasharray="3,2"/></svg>';
  }
}

// ============================================
// Trust signal icons
// ============================================
function renderTrustIcons() {
  const icons = {
    'trust-quality': '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    'trust-shipping': '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    'trust-guarantee': '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',
  };

  for (const [id, svg] of Object.entries(icons)) {
    const container = qs(`#${id}`);
    if (container) container.innerHTML = svg;
  }
}

// ============================================
// Newsletter
// ============================================
function bindNewsletter() {
  const form = qs('#newsletter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (!input.value.trim()) return;
    showToast("You're on the list!", 'success');
    form.reset();
  });
}
