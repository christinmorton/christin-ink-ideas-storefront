/**
 * Address Form — reusable address input form
 */
import { el } from '../utils/dom.js';

/**
 * Render an address form.
 * @param {Object} [existing] - Existing address data to pre-fill
 * @param {Function} onSubmit - Callback: (addressData) => void
 * @returns {HTMLElement}
 */
export function renderAddressForm(existing = null, onSubmit) {
  const field = (id, label, type = 'text', required = true, autocomplete = '') => {
    const input = el('input', {
      id,
      type,
      class: 'auth-form__input',
      required: required || undefined,
      autocomplete,
    });
    if (existing && existing[id]) input.value = existing[id];
    return el('div', { class: 'auth-form__field' },
      el('label', { for: id, class: 'auth-form__label' }, label),
      input,
    );
  };

  // Label select (enum: home, work, other)
  const labelSelect = el('select', { id: 'label', class: 'auth-form__input' },
    el('option', { value: '' }, '— Select —'),
    el('option', { value: 'home' }, 'Home'),
    el('option', { value: 'work' }, 'Work'),
    el('option', { value: 'other' }, 'Other'),
  );
  if (existing?.label) labelSelect.value = existing.label;

  const form = el('form', { class: 'address-form auth-form', novalidate: true },
    el('div', { class: 'auth-form__field' },
      el('label', { for: 'label', class: 'auth-form__label' }, 'Label'),
      labelSelect,
    ),
    el('div', { class: 'auth-form__row' },
      field('first_name', 'First Name', 'text', true, 'given-name'),
      field('last_name', 'Last Name', 'text', true, 'family-name'),
    ),
    field('address_line_1', 'Address Line 1', 'text', true, 'address-line1'),
    field('address_line_2', 'Address Line 2', 'text', false, 'address-line2'),
    el('div', { class: 'auth-form__row' },
      field('city', 'City', 'text', true, 'address-level2'),
      field('state', 'State / Province', 'text', true, 'address-level1'),
    ),
    el('div', { class: 'auth-form__row' },
      field('postal_code', 'ZIP / Postal Code', 'text', true, 'postal-code'),
      field('country_code', 'Country Code', 'text', true, 'country'),
    ),
    field('phone', 'Phone', 'tel', false, 'tel'),
    el('div', { class: 'address-form__error', id: 'address-error' }),
    el('button', { type: 'submit', class: 'btn btn--primary auth-form__submit' },
      existing ? 'Update Address' : 'Save Address'
    ),
  );

  // Default country code
  const countryInput = form.querySelector('#country_code');
  if (!countryInput.value) countryInput.value = 'US';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {};
    ['label', 'first_name', 'last_name', 'address_line_1', 'address_line_2',
     'city', 'state', 'postal_code', 'country_code', 'phone'].forEach(key => {
      const input = form.querySelector(`#${key}`);
      if (input && input.value) data[key] = input.value;
    });
    onSubmit(data);
  });

  return form;
}

/**
 * Render an address card (for selection).
 * @param {Object} address
 * @param {boolean} isSelected
 * @param {Function} onSelect
 * @returns {HTMLElement}
 */
export function renderAddressCard(address, isSelected, onSelect) {
  const card = el('button', {
    class: `address-card ${isSelected ? 'is-selected' : ''}`,
    type: 'button',
  },
    address.label ? el('span', { class: 'address-card__label' }, address.label) : null,
    el('span', { class: 'address-card__name' },
      `${address.first_name} ${address.last_name}`
    ),
    el('span', { class: 'address-card__line' }, address.address_line_1),
    address.address_line_2
      ? el('span', { class: 'address-card__line' }, address.address_line_2)
      : null,
    el('span', { class: 'address-card__line' },
      `${address.city}, ${address.state} ${address.postal_code}`
    ),
  );

  card.addEventListener('click', () => onSelect(address));
  return card;
}
