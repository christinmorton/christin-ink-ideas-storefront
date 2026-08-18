/**
 * Cart Item — line item row with quantity controls
 * Supports custom image preview from design store.
 */
import { el } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';
import { getCustomImage } from '../stores/design.js';

/**
 * Render a cart item row.
 * @param {Object} item - Cart item from API
 * @param {Object} callbacks - { onUpdate(id, qty), onRemove(id) }
 * @returns {HTMLElement}
 */
export function renderCartItem(item, { onUpdate, onRemove }) {
  const product = item.product || {};
  const variant = item.product_variant;
  const licenseTier = item.license_tier;
  const isDigital = product.product_type === 'digital';

  // Priority: 1) server-side design image URL, 2) local cache, 3) product image
  const designImageUrl = item.custom_design?.front?.image_url || null;
  const customImage = designImageUrl || getCustomImage(item.id);
  const productImage = product.images?.find(i => i.is_primary) || product.images?.[0];
  const imgSrc = customImage || productImage?.thumbnail_url || productImage?.url || '';
  const hasCustomDesign = !!(item.custom_design || getCustomImage(item.id));

  // Label: variant for physical, license tier for digital
  let itemLabel = null;
  if (isDigital && licenseTier) {
    itemLabel = licenseTier.license_type?.name || 'Digital License';
  } else if (variant) {
    itemLabel = [variant.size, variant.color].filter(Boolean).join(' / ');
  }

  const qtyMinus = el('button', { class: 'cart-item__qty-btn', 'aria-label': 'Decrease' }, '\u2212');
  const qtyDisplay = el('span', { class: 'cart-item__qty-num' }, String(item.quantity));
  const qtyPlus = el('button', { class: 'cart-item__qty-btn', 'aria-label': 'Increase' }, '+');

  qtyMinus.addEventListener('click', () => {
    if (item.quantity > 1) onUpdate(item.id, item.quantity - 1);
  });
  qtyPlus.addEventListener('click', () => onUpdate(item.id, item.quantity + 1));

  const removeBtn = el('button', { class: 'cart-item__remove' }, 'Remove');
  removeBtn.addEventListener('click', () => onRemove(item.id));

  // Build custom design info line
  const cd = item.custom_design;
  let designInfo = null;
  if (cd) {
    const parts = [];
    if (cd.placement) parts.push(cd.placement === 'both' ? 'Front & Back' : cd.placement.charAt(0).toUpperCase() + cd.placement.slice(1));
    if (cd.front?.text?.content) parts.push(`"${cd.front.text.content}"`);
    if (cd.back?.text?.content) parts.push(`Back: "${cd.back.text.content}"`);
    if (parts.length) designInfo = parts.join(' · ');
  }

  return el('div', { class: `cart-item ${hasCustomDesign ? 'cart-item--custom' : ''}`, dataset: { id: String(item.id) } },
    el('div', { class: 'cart-item__image' },
      imgSrc
        ? el('img', { src: imgSrc, alt: product.name || 'Custom design', loading: 'lazy' })
        : el('div', { class: 'cart-item__image-placeholder' }, 'Custom'),
    ),
    el('div', { class: 'cart-item__details' },
      el('h3', { class: 'cart-item__name' }, product.name || 'Custom Design'),
      hasCustomDesign ? el('span', { class: 'cart-item__custom-badge' }, 'Custom Design') : null,
      isDigital ? el('span', { class: 'digital-badge' }, 'Digital') : null,
      itemLabel ? el('p', { class: 'cart-item__variant' }, itemLabel) : null,
      designInfo ? el('p', { class: 'cart-item__design-info' }, designInfo) : null,
      el('p', { class: 'cart-item__unit-price' }, formatPrice(item.unit_price)),
    ),
    el('div', { class: 'cart-item__quantity' }, qtyMinus, qtyDisplay, qtyPlus),
    el('div', { class: 'cart-item__line-total' }, formatPrice(item.line_total)),
    removeBtn,
  );
}
