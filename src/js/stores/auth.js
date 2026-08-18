/**
 * Auth Store — token + user persistence via localStorage
 */

const TOKEN_KEY = 'christin_ink_token';
const USER_KEY = 'christin_ink_user';
const listeners = new Set();

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function isLoggedIn() {
  return !!getToken();
}

export function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notify();
}

export function setUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notify();
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notify();
}

export function onAuthChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  listeners.forEach(fn => fn(isLoggedIn(), getUser()));
}
