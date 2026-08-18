import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { showToast } from './components/toast.js';
import { renderAddressForm, renderAddressCard } from './components/address-form.js';
import { getCart, refreshCartPrices } from './api/cart.js';
import { getAddresses, createAddress } from './api/addresses.js';
import { estimateShipping } from './api/shipping.js';
import { validateCoupon } from './api/coupons.js';
import { checkout, guestCheckout, payOrder } from './api/orders.js';
import { isLoggedIn } from './stores/auth.js';
import { formatPrice } from './utils/format.js';
import { el, qs, qsa } from './utils/dom.js';
import { showFieldErrors, clearFieldErrors } from './utils/form-errors.js';

const state = {
  cart: null,
  addresses: [],
  selectedAddress: null,
  shippingRates: [],
  selectedRate: null,
  coupon: null,
  discount: 0,
  guestEmail: '',
  guestAddress: null,
  isDigitalOnly: false,
};

const loggedIn = isLoggedIn();

document.addEventListener('DOMContentLoaded', async () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  try {
    const cartRes = await getCart();
    state.cart = cartRes.data;

    if (!state.cart.items?.length) {
      window.location.href = '/cart/';
      return;
    }

    // Detect digital-only cart
    const items = state.cart.items || [];
    const hasPhysical = items.some(i => i.product?.product_type !== 'digital');
    state.isDigitalOnly = !hasPhysical;

    if (state.isDigitalOnly) {
      setupDigitalOnlyCheckout();
    } else if (loggedIn) {
      const addrRes = await getAddresses();
      state.addresses = addrRes.data || [];
      renderAddressList();
    } else {
      renderGuestForm();
    }

    bindStepNav();
    updateSummary();
  } catch (e) {
    console.error(e);
    showToast('Failed to load checkout.', 'error');
  }
});

// --- Digital-Only Checkout ---
function setupDigitalOnlyCheckout() {
  // Hide step indicators for address and shipping
  qsa('.checkout__step').forEach(s => {
    const step = parseInt(s.dataset.step);
    if (step === 1 || step === 2) s.hidden = true;
  });

  if (loggedIn) {
    showStep(3);
  } else {
    renderGuestEmailOnlyForm();
    const step1El = qs('.checkout__step[data-step="1"]');
    if (step1El) {
      step1El.hidden = false;
      step1El.textContent = 'Email';
    }
  }
}

function renderGuestEmailOnlyForm() {
  const panel = qs('#step-1');
  panel.innerHTML = '';

  const title = el('h2', { class: 'checkout__panel-title' }, 'Your Email');
  const subtitle = el('p', { class: 'checkout__panel-subtitle' },
    'We\u2019ll send your download links to this email address.');

  const emailField = el('div', { class: 'auth-form__field' },
    el('label', { for: 'guest-email', class: 'auth-form__label' }, 'Email Address'),
    el('input', {
      id: 'guest-email',
      type: 'email',
      class: 'auth-form__input',
      placeholder: 'you@example.com',
      required: true,
      autocomplete: 'email',
    }),
  );

  const continueBtn = el('button', {
    class: 'btn btn--primary',
    type: 'button',
    id: 'step-1-next',
  }, 'Continue to Review');

  continueBtn.addEventListener('click', () => {
    const emailInput = qs('#guest-email');
    state.guestEmail = emailInput.value.trim();
    emailInput.classList.remove('is-invalid');
    emailInput.parentElement.querySelector('.field-error')?.remove();
    if (!state.guestEmail) {
      emailInput.classList.add('is-invalid');
      const err = document.createElement('div');
      err.className = 'field-error';
      err.textContent = 'Email address is required.';
      emailInput.parentElement.appendChild(err);
      return;
    }
    showStep(3);
  });

  panel.append(title, subtitle, emailField, continueBtn);
}

// --- Step Navigation ---
function showStep(step) {
  qsa('.checkout__panel').forEach(p => p.hidden = true);
  qs(`#step-${step}`).hidden = false;
  qsa('.checkout__step').forEach(s => {
    s.classList.toggle('is-active', parseInt(s.dataset.step) === step);
    s.classList.toggle('is-done', parseInt(s.dataset.step) < step);
  });
  if (step === 2 && !state.isDigitalOnly) loadShippingRates();
  if (step === 3) renderOrderItems();
}

function bindStepNav() {
  if (!state.isDigitalOnly) {
    qs('#step-1-next')?.addEventListener('click', () => showStep(2));
    qs('#step-2-back')?.addEventListener('click', () => showStep(1));
    qs('#step-2-next')?.addEventListener('click', () => showStep(3));
  }
  qs('#step-3-back')?.addEventListener('click', () => {
    if (state.isDigitalOnly && !loggedIn) {
      showStep(1);
    } else if (state.isDigitalOnly) {
      // Authenticated digital-only — no back step
    } else {
      showStep(2);
    }
  });
  qs('#pay-btn').addEventListener('click', handlePay);
  qs('#apply-coupon').addEventListener('click', handleCoupon);
  if (loggedIn && !state.isDigitalOnly) {
    qs('#new-address-btn')?.addEventListener('click', showNewAddressForm);
  }
}

// --- Step 1: Address (Authenticated) ---
function renderAddressList() {
  const list = qs('#address-list');
  list.innerHTML = '';
  state.addresses.forEach(addr => {
    list.appendChild(renderAddressCard(addr, state.selectedAddress?.id === addr.id, (a) => {
      state.selectedAddress = a;
      renderAddressList();
      qs('#step-1-next').disabled = false;
    }));
  });
}

function showNewAddressForm() {
  const container = qs('#address-form-container');
  container.hidden = false;
  container.innerHTML = '';
  container.appendChild(renderAddressForm(null, async (data) => {
    try {
      const { data: addr } = await createAddress(data);
      state.addresses.push(addr);
      state.selectedAddress = addr;
      container.hidden = true;
      renderAddressList();
      qs('#step-1-next').disabled = false;
      showToast('Address saved.', 'success');
    } catch (e) {
      const errEl = container.querySelector('#address-error');
      if (errEl) {
        errEl.textContent = e.body?.message || 'Failed to save address.';
        errEl.classList.add('auth-form__error');
      }
    }
  }));
}

// --- Step 1: Address (Guest) ---
function renderGuestForm() {
  const panel = qs('#step-1');
  panel.innerHTML = '';

  const title = el('h2', { class: 'checkout__panel-title' }, 'Your Details');

  const emailField = el('div', { class: 'auth-form__field' },
    el('label', { for: 'guest-email', class: 'auth-form__label' }, 'Email Address'),
    el('input', {
      id: 'guest-email',
      type: 'email',
      class: 'auth-form__input',
      placeholder: 'you@example.com',
      required: true,
      autocomplete: 'email',
    }),
  );

  const addrContainer = el('div', { class: 'checkout__guest-address', id: 'guest-address-container' });

  panel.append(title, emailField, addrContainer);

  const addressForm = renderAddressForm(null, (data) => {
    const emailInput = qs('#guest-email');
    state.guestEmail = emailInput.value.trim();
    emailInput.classList.remove('is-invalid');
    emailInput.parentElement.querySelector('.field-error')?.remove();
    if (!state.guestEmail) {
      emailInput.classList.add('is-invalid');
      const err = document.createElement('div');
      err.className = 'field-error';
      err.textContent = 'Email address is required.';
      emailInput.parentElement.appendChild(err);
      return;
    }
    state.guestAddress = data;
    state.selectedAddress = { country_code: data.country_code };
    showStep(2);
  });

  const labelField = addressForm.querySelector('#label')?.closest('.auth-form__field');
  if (labelField) labelField.remove();

  const submitBtn = addressForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = 'Continue to Delivery';

  addrContainer.appendChild(addressForm);
}

// --- Step 2: Shipping ---
async function loadShippingRates() {
  const container = qs('#shipping-options');
  container.innerHTML = '<p class="checkout__loading">Loading rates...</p>';

  const countryCode = loggedIn
    ? state.selectedAddress.country_code
    : state.guestAddress?.country_code || 'US';

  try {
    const { data: rates } = await estimateShipping(countryCode, state.cart.total);
    state.shippingRates = rates || [];
    container.innerHTML = '';

    if (!rates.length) {
      container.appendChild(el('p', { class: 'checkout__loading' }, 'No shipping options available.'));
      return;
    }

    rates.forEach(rate => {
      const option = el('button', {
        class: `checkout__shipping-option ${state.selectedRate?.id === rate.id ? 'is-selected' : ''}`,
        type: 'button',
      },
        el('span', { class: 'checkout__shipping-name' }, rate.name),
        el('span', { class: 'checkout__shipping-price' }, formatPrice(rate.price)),
      );
      option.addEventListener('click', () => {
        state.selectedRate = rate;
        container.querySelectorAll('.checkout__shipping-option').forEach(o => o.classList.remove('is-selected'));
        option.classList.add('is-selected');
        qs('#step-2-next').disabled = false;
        updateSummary();
      });
      container.appendChild(option);
    });
  } catch (e) {
    console.error(e);
    container.innerHTML = '<p class="checkout__loading">Failed to load rates.</p>';
  }
}

// --- Step 3: Review ---
function renderOrderItems() {
  const container = qs('#order-items');
  container.innerHTML = '';
  (state.cart.items || []).forEach(item => {
    const product = item.product || {};
    const isDigital = product.product_type === 'digital';
    const tierName = item.license_tier?.license_type?.name;
    const label = isDigital && tierName ? `${product.name} (${tierName})` : (product.name || 'Product');
    const cd = item.custom_design;
    const designLabel = cd ? (cd.placement === 'both' ? 'Front & Back' : cd.placement) : null;
    const designImgUrl = cd?.front?.image_url || null;

    container.appendChild(el('div', { class: 'checkout__item' },
      designImgUrl
        ? el('img', { src: designImgUrl, alt: 'Design preview', class: 'checkout__item-thumb', loading: 'lazy' })
        : null,
      el('span', { class: 'checkout__item-name' },
        label,
        isDigital ? el('span', { class: 'digital-badge', style: 'margin-left: 0.5rem;' }, 'Digital') : null,
        designLabel ? el('span', { class: 'cart-item__custom-badge', style: 'margin-left: 0.5rem;' }, designLabel) : null,
      ),
      el('span', { class: 'checkout__item-qty' }, `x${item.quantity}`),
      el('span', { class: 'checkout__item-price' }, formatPrice(item.line_total)),
    ));
  });
}

async function handleCoupon() {
  const code = qs('#coupon-input').value.trim();
  const msgEl = qs('#coupon-message');
  if (!code) return;

  try {
    const res = await validateCoupon(code, state.cart.total);
    state.coupon = res.data?.coupon || res.coupon;
    state.discount = parseFloat(res.data?.estimated_discount || res.estimated_discount || 0);
    msgEl.textContent = `Coupon applied! -${formatPrice(state.discount)}`;
    msgEl.className = 'checkout__coupon-msg checkout__coupon-msg--success';
    msgEl.hidden = false;
    updateSummary();
  } catch (e) {
    state.coupon = null;
    state.discount = 0;
    msgEl.textContent = e.body?.message || 'Invalid coupon code.';
    msgEl.className = 'checkout__coupon-msg checkout__coupon-msg--error';
    msgEl.hidden = false;
    updateSummary();
  }
}

async function handlePay() {
  const btn = qs('#pay-btn');
  btn.disabled = true;
  btn.textContent = 'Processing...';

  try {
    let order;

    if (loggedIn) {
      const payload = {
        coupon_code: state.coupon?.code || undefined,
      };
      if (!state.isDigitalOnly) {
        payload.shipping_address_id = state.selectedAddress.id;
        payload.billing_address_id = state.selectedAddress.id;
        payload.shipping_rate_id = state.selectedRate?.id;
      }
      const res = await checkout(payload);
      order = res.data;
    } else {
      const payload = {
        guest_email: state.guestEmail,
        coupon_code: state.coupon?.code || undefined,
      };
      if (!state.isDigitalOnly) {
        payload.shipping_address = state.guestAddress;
        payload.shipping_rate_id = state.selectedRate?.id;
      }
      const res = await guestCheckout(payload);
      order = res.data;
    }

    const origin = window.location.origin;
    const successParams = `order=${order.order_number}${!loggedIn ? `&email=${encodeURIComponent(state.guestEmail)}` : ''}`;
    const { data } = await payOrder(
      order.id,
      `${origin}/checkout/success/?${successParams}`,
      `${origin}/checkout/`,
    );

    if (data?.checkout_url) {
      window.location.href = data.checkout_url;
    } else {
      window.location.href = `/checkout/success/?${successParams}`;
    }
  } catch (e) {
    console.error(e);

    if (e.status === 409 && e.body?.code === 'PRICE_DRIFT') {
      showToast('Some prices have changed. Updating your cart...', 'warning');
      try {
        const refreshed = await refreshCartPrices();
        state.cart = refreshed.data;
        updateSummary();
        renderOrderItems();
        showToast('Prices updated. Please review and try again.', 'info');
      } catch {
        showToast('Please refresh the page and try again.', 'error');
      }
      btn.disabled = false;
      btn.textContent = 'Pay with Stripe';
      return;
    }

    if (e.body?.errors) {
      const activePanel = qs('.checkout__panel:not([hidden])');
      if (activePanel) showFieldErrors(activePanel, e.body.errors);
    }
    showToast(e.body?.message || 'Checkout failed. Please try again.', 'error');
    btn.disabled = false;
    btn.textContent = 'Pay with Stripe';
  }
}

// --- Summary ---
function updateSummary() {
  const subtotal = parseFloat(state.cart?.total || 0);
  const shipping = state.selectedRate ? parseFloat(state.selectedRate.price) : 0;
  const total = subtotal + shipping - state.discount;

  qs('#summary-subtotal').textContent = formatPrice(subtotal);

  const shippingRow = qs('#shipping-row');
  if (state.isDigitalOnly && shippingRow) {
    shippingRow.hidden = true;
  } else {
    qs('#summary-shipping').textContent = state.selectedRate ? formatPrice(shipping) : '\u2014';
  }

  const discountRow = qs('#discount-row');
  if (state.discount > 0) {
    discountRow.hidden = false;
    qs('#summary-discount').textContent = `-${formatPrice(state.discount)}`;
  } else {
    discountRow.hidden = true;
  }

  qs('#summary-total').textContent = formatPrice(Math.max(0, total));
}
