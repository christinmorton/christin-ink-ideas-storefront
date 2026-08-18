/**
 * Garment Selector — clickable cards for garment type selection
 */
import { el, qs } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';
import { GARMENTS } from '../data/garments.js';

const GARMENT_ICONS = {
  tshirt: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M30 15 L20 25 L10 20 L15 40 L25 35 L25 85 L75 85 L75 35 L85 40 L90 20 L80 25 L70 15 Z"/>
    <path d="M30 15 Q50 30 70 15" stroke-dasharray="3,2"/>
  </svg>`,
  hoodie: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M30 15 L15 30 L5 25 L10 50 L22 45 L22 85 L78 85 L78 45 L90 50 L95 25 L85 30 L70 15 Z"/>
    <path d="M30 15 Q50 30 70 15" stroke-dasharray="3,2"/>
    <path d="M42 15 Q50 45 58 15" stroke-width="1.5"/>
    <ellipse cx="50" cy="10" rx="12" ry="6"/>
  </svg>`,
  sweatshirt: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M30 15 L18 28 L8 23 L12 45 L24 40 L24 85 L76 85 L76 40 L88 45 L92 23 L82 28 L70 15 Z"/>
    <path d="M30 15 Q50 28 70 15" stroke-dasharray="3,2"/>
  </svg>`,
};

/**
 * Render garment type selection cards.
 * @param {string} containerSelector
 * @param {string} currentType - Currently selected garment type key
 * @param {Function} onChange - Called with garment type key on selection
 */
export function renderGarmentSelector(containerSelector, currentType, onChange) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  const heading = el('span', { class: 'garment-selector__label' }, 'Garment');
  container.appendChild(heading);

  const grid = el('div', { class: 'garment-selector__grid' });

  for (const [key, garment] of Object.entries(GARMENTS)) {
    const card = el('button', {
      class: `garment-selector__card ${key === currentType ? 'is-active' : ''}`,
      dataset: { garment: key },
    },
      el('div', { class: 'garment-selector__icon', html: GARMENT_ICONS[key] }),
      el('div', { class: 'garment-selector__info' },
        el('span', { class: 'garment-selector__name' }, garment.label),
        el('span', { class: 'garment-selector__price' }, `From ${formatPrice(garment.price)}`),
      ),
    );

    card.addEventListener('click', () => {
      grid.querySelectorAll('.garment-selector__card').forEach(c =>
        c.classList.toggle('is-active', c === card)
      );
      onChange(key);
    });

    grid.appendChild(card);
  }

  container.appendChild(grid);
}
