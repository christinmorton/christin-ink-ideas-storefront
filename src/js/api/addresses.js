/**
 * Address API calls
 */
import { get, post, put, del } from './client.js';

export function getAddresses() {
  return get('/addresses');
}

export function createAddress(data) {
  return post('/addresses', data);
}

export function updateAddress(id, data) {
  return put(`/addresses/${id}`, data);
}

export function deleteAddress(id) {
  return del(`/addresses/${id}`);
}
