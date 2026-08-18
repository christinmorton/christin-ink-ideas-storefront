import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { lookupOrder } from './api/orders.js';
const getDownloadUrl = (token) => `/api/v1/downloads/${token}`;

import { formatPrice, formatDate } from './utils/format.js';
import { el, qs } from './utils/dom.js';

document.addEventListener('DOMContentLoaded', () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  qs('#track-form').addEventListener('submit', handleTrack);
});

async function handleTrack(e) {
  e.preventDefault();
  const email = qs('#email').value.trim();
  const orderNumber = qs('#order-number').value.trim();
  const errorEl = qs('#form-error');
  const resultEl = qs('#order-result');

  errorEl.hidden = true;
  resultEl.hidden = true;

  if (!email || !orderNumber) {
    errorEl.textContent = 'Both fields are required.';
    errorEl.hidden = false;
    return;
  }

  const btn = qs('#track-form button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Looking up...';

  try {
    const { data: order } = await lookupOrder(email, orderNumber);
    renderOrder(order, resultEl);
  } catch (err) {
    if (err.status === 404) {
      errorEl.textContent = 'No order found. Please check your email and order number.';
    } else {
      errorEl.textContent = err.body?.message || 'Something went wrong. Please try again.';
    }
    errorEl.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Look Up Order';
  }
}

function renderOrder(order, container) {
  container.innerHTML = '';
  container.hidden = false;

  const statusLabel = (order.status || 'pending').replace(/_/g, ' ');

  container.appendChild(el('h2', { class: 'order-track__title' }, `Order ${order.order_number}`));

  const info = el('div', { class: 'order-track__info' },
    row('Status', el('span', { class: `order-track__status order-track__status--${order.status}` }, statusLabel)),
    row('Date', formatDate(order.created_at)),
    row('Subtotal', formatPrice(order.subtotal)),
    row('Shipping', formatPrice(order.shipping_cost)),
  );

  if (parseFloat(order.discount_amount) > 0) {
    info.appendChild(row('Discount', `-${formatPrice(order.discount_amount)}`));
  }

  info.appendChild(el('hr'));
  info.appendChild(row('Total', formatPrice(order.total)));

  container.appendChild(info);

  if (order.tracking_number) {
    const trackingLink = order.tracking_url
      ? el('a', { href: order.tracking_url, target: '_blank', rel: 'noopener noreferrer' }, order.tracking_number)
      : order.tracking_number;
    container.appendChild(el('div', { class: 'order-track__tracking' },
      el('strong', {}, 'Tracking: '), trackingLink,
    ));
  }

  if (order.items?.length) {
    const items = el('div', { class: 'order-track__items' },
      el('h3', { class: 'order-track__items-title' }, 'Items'),
      ...order.items.map(item =>
        el('div', { class: 'order-track__item' },
          el('span', {}, `${item.product_name}${item.variant_name ? ` (${item.variant_name})` : ''}`),
          el('span', {}, `x${item.quantity}`),
          el('span', {}, formatPrice(item.total_price)),
        )
      ),
    );
    container.appendChild(items);
  }

  // Download links for digital orders
  if (order.has_digital_items && order.download_links?.length && ['paid', 'delivered'].includes(order.status)) {
    const downloads = el('div', { class: 'order-track__downloads' },
      el('h3', { class: 'order-track__items-title' }, 'Your Downloads'),
      ...order.download_links.map(link => {
        const remaining = link.max_downloads - link.download_count;
        return el('div', { class: 'order-track__download-row' },
          el('span', { class: 'order-track__download-name' }, link.file_name || 'File'),
          el('span', { class: 'order-track__download-remaining' }, `${remaining} of ${link.max_downloads} remaining`),
          remaining > 0
            ? el('a', {
                href: getDownloadUrl(link.token),
                class: 'btn btn--primary btn--sm',
                target: '_blank',
                rel: 'noopener',
              }, 'Download')
            : el('span', { class: 'order-track__download-exhausted' }, 'Limit reached'),
        );
      }),
    );
    container.appendChild(downloads);
  }
}

function row(label, value) {
  const valNode = typeof value === 'string' ? document.createTextNode(value) : value;
  return el('div', { class: 'order-track__row' },
    el('span', {}, label),
    el('span', {}, valNode),
  );
}
