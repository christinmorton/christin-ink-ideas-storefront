import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { renderAddressForm } from './components/address-form.js';
import { showToast } from './components/toast.js';
import { getMe, updateMe, logout } from './api/auth.js';
import { getAddresses, createAddress, deleteAddress } from './api/addresses.js';
import { getOrders } from './api/orders.js';
import { isLoggedIn, clearAuth, setUser } from './stores/auth.js';
import { el, qs, qsa } from './utils/dom.js';
import { showFieldErrors, clearFieldErrors } from './utils/form-errors.js';

document.addEventListener('DOMContentLoaded', async () => {
  if (!isLoggedIn()) { window.location.href = '/login/'; return; }

  renderNav('#nav-container');
  renderFooter('#footer-container');

  // Tab switching
  qsa('.account__tab[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      qsa('.account__tab').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      qsa('.account__panel').forEach(p => p.hidden = true);
      qs(`#tab-${tab.dataset.tab}`).hidden = false;
    });
  });

  loadDashboard();
  await loadProfile();
  await loadAddresses();
  initAddressForm();

  // Logout
  qs('#logout-btn').addEventListener('click', async () => {
    try { await logout(); } catch { /* ok */ }
    clearAuth();
    window.location.href = '/';
  });
});

// --- Dashboard Cards ---
async function loadDashboard() {
  const container = qs('#dashboard-cards');
  if (!container) return;

  try {
    const [ordersRes, addressesRes] = await Promise.all([
      getOrders(1, 1).catch(() => null),
      getAddresses().catch(() => null),
    ]);

    const orderCount = ordersRes?.meta?.total ?? ordersRes?.data?.length ?? 0;
    const addressCount = addressesRes?.data?.length ?? 0;

    const cards = [
      { icon: '\u{1F4E6}', count: orderCount, label: 'Orders', href: '/account/orders/' },
      { icon: '\u{1F3E0}', count: addressCount, label: 'Addresses', action: 'addresses' },
    ];

    container.innerHTML = '';
    cards.forEach(c => {
      const linkEl = c.href
        ? el('a', { href: c.href, class: 'account__dash-link' }, 'View \u2192')
        : el('button', {
            type: 'button',
            class: 'account__dash-link',
            onClick: () => {
              const tab = qs(`.account__tab[data-tab="${c.action}"]`);
              if (tab) tab.click();
            },
          }, 'Manage \u2192');

      container.appendChild(
        el('div', { class: 'account__dash-card' },
          el('span', { class: 'account__dash-icon' }, c.icon),
          el('span', { class: 'account__dash-count' }, String(c.count)),
          el('span', { class: 'account__dash-label' }, c.label),
          linkEl,
        ),
      );
    });
  } catch (e) {
    console.error('Dashboard load error:', e);
  }
}

async function loadProfile() {
  try {
    const { user } = await getMe();
    qs('#first-name').value = user.first_name || '';
    qs('#last-name').value = user.last_name || '';
    qs('#email').value = user.email || '';
    qs('#phone').value = user.phone || '';
  } catch (e) {
    console.error(e);
  }

  const profileForm = qs('#profile-form');
  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = qs('#profile-error');
    errEl.hidden = true;
    clearFieldErrors(profileForm);
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
      const { user } = await updateMe({
        first_name: qs('#first-name').value,
        last_name: qs('#last-name').value,
        email: qs('#email').value,
        phone: qs('#phone').value,
      });
      setUser(user);
      showToast('Profile updated!', 'success');
    } catch (e) {
      const errors = e.body?.errors;
      if (errors) showFieldErrors(profileForm, errors);
      const msg = e.body?.message || 'Failed to update profile.';
      errEl.textContent = msg;
      errEl.hidden = false;
    }
    btn.disabled = false;
    btn.textContent = 'Save Changes';
  });
}

async function loadAddresses() {
  const list = qs('#addresses-list');
  try {
    const { data: addresses } = await getAddresses();
    list.innerHTML = '';
    if (!addresses?.length) {
      list.appendChild(el('p', { class: 'account__empty-text' }, 'No saved addresses.'));
    } else {
      addresses.forEach(addr => {
        const card = el('div', { class: 'account__address-card' },
          addr.label ? el('span', { class: 'address-card__label' }, addr.label) : null,
          el('strong', {}, `${addr.first_name} ${addr.last_name}`),
          el('p', {}, addr.address_line_1),
          addr.address_line_2 ? el('p', {}, addr.address_line_2) : null,
          el('p', {}, `${addr.city}, ${addr.state} ${addr.postal_code}`),
          addr.is_default ? el('span', { class: 'account__default-badge' }, 'Default') : null,
          el('button', {
            class: 'account__delete-addr',
            onClick: async () => {
              try {
                await deleteAddress(addr.id);
                showToast('Address removed.', 'info');
                await loadAddresses();
              } catch { showToast('Failed to delete.', 'error'); }
            },
          }, 'Remove'),
        );
        list.appendChild(card);
      });
    }
  } catch (e) {
    console.error(e);
  }
}

function initAddressForm() {
  qs('#add-address-btn').addEventListener('click', () => {
    const wrap = qs('#address-form-wrap');
    wrap.hidden = false;
    wrap.innerHTML = '';
    wrap.appendChild(renderAddressForm(null, async (data) => {
      try {
        await createAddress(data);
        wrap.hidden = true;
        showToast('Address added!', 'success');
        await loadAddresses();
      } catch (e) {
        const errors = e.body?.errors;
        if (errors) {
          const details = Object.entries(errors).map(([k, v]) => `${k}: ${v[0]}`).join(', ');
          showToast(details, 'error');
        } else {
          showToast(e.body?.message || 'Failed to add address.', 'error');
        }
      }
    }));
  });
}
