/**
 * Toast — slide-in notifications, auto-dismiss, stacking
 */
import { el, qs } from '../utils/dom.js';

let container = null;

function ensureContainer() {
  if (container) return;
  container = el('div', { class: 'toast-container' });
  document.body.appendChild(container);
}

/**
 * Show a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'info'} [type='info']
 * @param {number} [duration=3000]
 */
export function showToast(message, type = 'info', duration = type === 'error' ? 6000 : 3000) {
  ensureContainer();

  const toast = el('div', { class: `toast toast--${type}` },
    el('span', { class: 'toast__message' }, message),
    el('button', { class: 'toast__close', 'aria-label': 'Dismiss', html: '&times;' }),
  );

  toast.querySelector('.toast__close').addEventListener('click', () => dismiss(toast));
  container.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => toast.classList.add('is-visible'));

  if (duration > 0) {
    setTimeout(() => dismiss(toast), duration);
  }
}

function dismiss(toast) {
  toast.classList.remove('is-visible');
  toast.addEventListener('transitionend', () => toast.remove(), { once: true });
}
