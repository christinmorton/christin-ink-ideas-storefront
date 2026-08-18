/**
 * Order Card — order summary for history page
 */
import { el } from '../utils/dom.js';
import { formatPrice, formatDate } from '../utils/format.js';

const STATUS_LABELS = {
  pending: 'Pending',
  paid: 'Paid',
  submitted: 'In Production',
  in_production: 'In Production',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

const STATUS_CLASSES = {
  pending: 'order-card__status--pending',
  paid: 'order-card__status--paid',
  shipped: 'order-card__status--shipped',
  delivered: 'order-card__status--delivered',
  cancelled: 'order-card__status--cancelled',
};

/**
 * Render an order card.
 * @param {Object} order
 * @param {Function} [onExpand] - Callback to show detail
 * @returns {HTMLElement}
 */
export function renderOrderCard(order, onExpand) {
  const statusClass = STATUS_CLASSES[order.status] || '';
  const statusLabel = STATUS_LABELS[order.status] || order.status;

  const headerChildren = [
    el('span', { class: 'order-card__number' }, `#${order.order_number}`),
  ];
  if (order.has_digital_items) {
    headerChildren.push(el('span', { class: 'digital-badge' }, 'Digital'));
  }
  headerChildren.push(el('span', { class: `order-card__status ${statusClass}` }, statusLabel));

  const card = el('article', { class: 'order-card' },
    el('div', { class: 'order-card__header' }, ...headerChildren),
    el('div', { class: 'order-card__body' },
      el('span', { class: 'order-card__date' }, formatDate(order.created_at)),
      el('span', { class: 'order-card__items' }, `${order.items_count || 0} item${order.items_count !== 1 ? 's' : ''}`),
      el('span', { class: 'order-card__total' }, formatPrice(order.total)),
    ),
    order.tracking_number
      ? el('div', { class: 'order-card__tracking' },
          el('span', {}, 'Tracking: '),
          order.tracking_url
            ? el('a', { href: order.tracking_url, target: '_blank', rel: 'noopener' }, order.tracking_number)
            : el('span', {}, order.tracking_number),
        )
      : null,
    order.has_digital_items && ['paid', 'delivered'].includes(order.status)
      ? el('a', { href: '/account/downloads/', class: 'order-card__downloads-link' }, 'View Downloads \u2192')
      : null,
  );

  if (onExpand) {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => onExpand(order));
  }

  return card;
}
