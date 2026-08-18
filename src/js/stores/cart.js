/**
 * Cart Store — session ID for guests, item count, cross-page events
 */

const SESSION_KEY = 'christin_ink_cart_session';
const COUNT_KEY = 'christin_ink_cart_count';
const listeners = new Set();

export function getCartSession() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function getCartCount() {
  return parseInt(localStorage.getItem(COUNT_KEY) || '0', 10);
}

export function setCartCount(count) {
  localStorage.setItem(COUNT_KEY, String(count));
  notify();
}

export function clearCartSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(COUNT_KEY);
  notify();
}

export function onCartChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  listeners.forEach(fn => fn(getCartCount()));
}
