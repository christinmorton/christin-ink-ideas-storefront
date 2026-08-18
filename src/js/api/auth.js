/**
 * Auth API calls
 */
import { get, post, put } from './client.js';

export function register(data) {
  return post('/register', data);
}

export function login(data) {
  return post('/login', data);
}

export function requestMagicLink(email) {
  return post('/magic-link', { email });
}

export function verifyMagicLink(email, token) {
  return post('/magic-link/verify', { email, token });
}

export function forgotPassword(email) {
  return post('/forgot-password', { email });
}

export function resetPassword(data) {
  return post('/reset-password', data);
}

export function logout() {
  return post('/logout');
}

export function getMe() {
  return get('/me');
}

export function updateMe(data) {
  return put('/me', data);
}
