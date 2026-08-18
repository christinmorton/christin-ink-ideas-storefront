/**
 * Variant Picker — size buttons + color swatches
 * Updates the displayed price when a variant is selected.
 */
import { el, qs } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';

/**
 * Render a variant picker for a product.
 * @param {Array} variants - Product variants from API
 * @param {string} basePrice - Product base price
 * @param {string} containerSelector - Where to render
 * @param {Function} onSelect - Callback when variant is selected: (variant) => void
 */
export function renderVariantPicker(variants, basePrice, containerSelector, onSelect) {
  const container = qs(containerSelector);
  if (!container || !variants || !variants.length) return;

  const sizes = [...new Set(variants.filter(v => v.size).map(v => v.size))];
  const colors = [...new Set(variants.filter(v => v.color).map(v => v.color))];

  let selectedSize = null;
  let selectedColor = null;

  function findVariant() {
    // Require all available options to be selected before returning a match
    if (sizes.length && !selectedSize) return null;
    if (colors.length && !selectedColor) return null;

    return variants.find(v =>
      (!selectedSize || v.size === selectedSize) &&
      (!selectedColor || v.color === selectedColor)
    ) || null;
  }

  function updateSelection() {
    const variant = findVariant();
    if (onSelect) onSelect(variant);

    // Update availability indicators
    container.querySelectorAll('.variant-picker__size-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.size === selectedSize);
    });
    container.querySelectorAll('.variant-picker__color-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.color === selectedColor);
    });
  }

  // Size buttons
  if (sizes.length) {
    const sizeGroup = el('div', { class: 'variant-picker__group' },
      el('span', { class: 'variant-picker__label' }, 'Size'),
      el('div', { class: 'variant-picker__options' },
        ...sizes.map(size => {
          const btn = el('button', {
            class: 'variant-picker__size-btn',
            dataset: { size },
          }, size);
          btn.addEventListener('click', () => {
            selectedSize = selectedSize === size ? null : size;
            updateSelection();
          });
          return btn;
        })
      )
    );
    container.appendChild(sizeGroup);
  }

  // Color swatches
  if (colors.length) {
    const colorGroup = el('div', { class: 'variant-picker__group' },
      el('span', { class: 'variant-picker__label' }, 'Color'),
      el('div', { class: 'variant-picker__options' },
        ...colors.map(color => {
          const variant = variants.find(v => v.color === color);
          const btn = el('button', {
            class: 'variant-picker__color-btn',
            dataset: { color },
            title: color,
          },
            el('span', {
              class: 'variant-picker__swatch',
              style: `background-color: ${variant?.color_hex || '#ccc'}`,
            })
          );
          btn.addEventListener('click', () => {
            selectedColor = selectedColor === color ? null : color;
            updateSelection();
          });
          return btn;
        })
      )
    );
    container.appendChild(colorGroup);
  }
}
