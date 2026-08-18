import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { renderBreadcrumb } from './components/breadcrumb.js';
import { renderCartItem } from './components/cart-item.js';
import { showToast } from './components/toast.js';
import { getCart, updateCartItem, removeCartItem } from './api/cart.js';
import { setCartCount } from './stores/cart.js';
import { formatPrice } from './utils/format.js';
import { el, qs } from './utils/dom.js';

document.addEventListener('DOMContentLoaded', async () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  qs('#breadcrumb-container').appendChild(
    renderBreadcrumb([{ label: 'Home', href: '/' }, { label: 'Cart' }])
  );

  await loadCart();
});

async function loadCart() {
  const loadingEl = qs('#cart-loading');
  const contentEl = qs('#cart-content');
  const emptyEl = qs('#cart-empty');

  loadingEl.hidden = false;
  contentEl.hidden = true;
  emptyEl.hidden = true;

  try {
    const { data: cart } = await getCart();
    const items = cart.items || [];
    setCartCount(cart.items_count || 0);

    loadingEl.hidden = true;

    if (!items.length) {
      emptyEl.hidden = false;
      return;
    }

    contentEl.hidden = false;

    // Detect digital items and show info message
    const hasDigital = items.some(i => i.product?.product_type === 'digital');
    const digitalMsg = qs('#cart-digital-msg');
    if (hasDigital && digitalMsg) {
      digitalMsg.hidden = false;
    } else if (!hasDigital && digitalMsg) {
      digitalMsg.hidden = true;
    } else if (hasDigital) {
      const msg = el('p', { class: 'cart-page__digital-msg', id: 'cart-digital-msg' },
        'Digital items will be available for download after payment.');
      contentEl.prepend(msg);
    }

    renderItems(items);
    updateSummary(cart);
  } catch (e) {
    console.error(e);
    loadingEl.hidden = true;
    emptyEl.hidden = false;
  }
}

function renderItems(items) {
  const container = qs('#cart-items');
  container.innerHTML = '';

  items.forEach(item => {
    container.appendChild(renderCartItem(item, {
      onUpdate: async (id, qty) => {
        try {
          await updateCartItem(id, qty);
          await loadCart();
        } catch (e) {
          console.error(e);
          showToast('Failed to update quantity.', 'error');
        }
      },
      onRemove: async (id) => {
        try {
          await removeCartItem(id);
          showToast('Item removed.', 'info');
          await loadCart();
        } catch (e) {
          console.error(e);
          showToast('Failed to remove item.', 'error');
        }
      },
    }));
  });
}

function updateSummary(cart) {
  qs('#cart-subtotal').textContent = formatPrice(cart.total || 0);
}
