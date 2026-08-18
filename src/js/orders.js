import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { renderBreadcrumb } from './components/breadcrumb.js';
import { renderOrderCard } from './components/order-card.js';
import { getOrders } from './api/orders.js';
import { isLoggedIn } from './stores/auth.js';
import { el, qs } from './utils/dom.js';

let currentPage = 1;

document.addEventListener('DOMContentLoaded', async () => {
  if (!isLoggedIn()) { window.location.href = '/login/'; return; }

  renderNav('#nav-container');
  renderFooter('#footer-container');

  qs('#breadcrumb-container').appendChild(
    renderBreadcrumb([
      { label: 'Home', href: '/' },
      { label: 'Account', href: '/account/' },
      { label: 'Orders' },
    ])
  );

  await loadOrders();
});

async function loadOrders() {
  const list = qs('#orders-list');
  const emptyEl = qs('#orders-empty');

  try {
    const { data: orders, meta } = await getOrders(currentPage);
    list.innerHTML = '';

    if (!orders?.length) {
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    orders.forEach(order => {
      list.appendChild(renderOrderCard(order));
    });

    // Simple pagination
    const pagEl = qs('#orders-pagination');
    if (meta && meta.last_page > 1) {
      pagEl.hidden = false;
      pagEl.innerHTML = '';
      if (currentPage > 1) {
        pagEl.appendChild(el('button', {
          class: 'btn btn--outline',
          onClick: () => { currentPage--; loadOrders(); },
        }, 'Previous'));
      }
      pagEl.appendChild(el('span', { style: 'padding: 0 1rem;' },
        `Page ${meta.current_page} of ${meta.last_page}`
      ));
      if (currentPage < meta.last_page) {
        pagEl.appendChild(el('button', {
          class: 'btn btn--outline',
          onClick: () => { currentPage++; loadOrders(); },
        }, 'Next'));
      }
    }
  } catch (e) {
    console.error(e);
    list.innerHTML = '';
    emptyEl.hidden = false;
  }
}
