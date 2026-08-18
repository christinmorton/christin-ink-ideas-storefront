import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { getOrders, lookupOrder } from './api/orders.js';
const getDownloadUrl = (token) => `/api/v1/downloads/${token}`;

import { isLoggedIn } from './stores/auth.js';
import { setCartCount } from './stores/cart.js';
import { formatPrice, formatDate } from './utils/format.js';
import { el, qs } from './utils/dom.js';

document.addEventListener('DOMContentLoaded', async () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');
  setCartCount(0);

  const params = new URLSearchParams(window.location.search);
  const orderNumber = params.get('order');
  const guestEmail = params.get('email');
  const loggedIn = isLoggedIn();

  if (orderNumber) {
    try {
      let order;

      if (loggedIn) {
        const { data: orders } = await getOrders(1, 50);
        order = (orders || []).find(o => o.order_number === orderNumber);
      } else if (guestEmail) {
        const res = await lookupOrder(guestEmail, orderNumber);
        order = res.data;
      }

      if (order) {
        const details = qs('#order-details');
        details.appendChild(el('div', { class: 'order-success__row' },
          el('span', {}, 'Order Number'),
          el('strong', {}, order.order_number),
        ));
        details.appendChild(el('div', { class: 'order-success__row' },
          el('span', {}, 'Total'),
          el('strong', {}, formatPrice(order.total)),
        ));
        details.appendChild(el('div', { class: 'order-success__row' },
          el('span', {}, 'Date'),
          el('strong', {}, formatDate(order.created_at)),
        ));

        // Show download links for digital orders
        if (order.has_digital_items && order.download_links?.length) {
          renderDownloadLinks(order.download_links);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  // Update CTA based on guest vs auth
  if (!loggedIn && guestEmail) {
    const subtitle = qs('.order-success__subtitle');
    if (subtitle) subtitle.textContent = `A confirmation will be sent to ${guestEmail}`;

    const actions = qs('.order-success__actions');
    if (actions) {
      actions.innerHTML = '';
      actions.appendChild(el('a', { href: '/orders/track/', class: 'btn btn--primary' }, 'Track Your Order'));
      actions.appendChild(el('a', { href: '/catalog/', class: 'btn btn--outline' }, 'Continue Shopping'));
    }
  }
});

function renderDownloadLinks(links) {
  const container = qs('#download-links');
  if (!container || !links?.length) return;

  container.hidden = false;
  container.appendChild(el('h3', { class: 'order-success__downloads-title' }, 'Your Downloads'));

  links.forEach(link => {
    const remaining = link.max_downloads - link.download_count;
    const downloadBtn = el('a', {
      href: getDownloadUrl(link.token),
      class: 'btn btn--outline btn--sm',
      target: '_blank',
      rel: 'noopener',
    }, 'Download');

    container.appendChild(el('div', { class: 'order-success__download-row' },
      el('span', { class: 'order-success__download-name' }, link.file_name || 'File'),
      el('span', { class: 'order-success__download-remaining' },
        `${remaining} of ${link.max_downloads} downloads remaining`),
      downloadBtn,
    ));
  });
}
