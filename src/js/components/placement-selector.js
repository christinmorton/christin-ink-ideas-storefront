/**
 * Placement Selector — Front Only / Back Only / Both Sides radio buttons
 */
import { el, qs } from '../utils/dom.js';

const OPTIONS = [
  { value: 'front', label: 'Front Only' },
  { value: 'back', label: 'Back Only' },
  { value: 'both', label: 'Both Sides' },
];

/**
 * Render placement radio buttons.
 * @param {string} containerSelector
 * @param {string} currentPlacement - 'front' | 'back' | 'both'
 * @param {Function} onChange - Called with placement value
 */
export function renderPlacementSelector(containerSelector, currentPlacement, onChange) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  const label = el('span', { class: 'variant-picker__label' }, 'Placement');
  const options = el('div', { class: 'placement-selector__options' },
    ...OPTIONS.map(opt => {
      const btn = el('button', {
        class: `placement-selector__btn ${opt.value === currentPlacement ? 'is-active' : ''}`,
        dataset: { placement: opt.value },
      }, opt.label);

      btn.addEventListener('click', () => {
        container.querySelectorAll('.placement-selector__btn').forEach(b =>
          b.classList.toggle('is-active', b === btn)
        );
        onChange(opt.value);
      });

      return btn;
    })
  );

  container.appendChild(el('div', { class: 'placement-selector' }, label, options));
}
