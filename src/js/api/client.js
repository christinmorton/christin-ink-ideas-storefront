/**
 * API Client — fetch wrapper for the Christin Ink Ideas API
 */
import { getToken } from '../stores/auth.js';
import { getCartSession } from '../stores/cart.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

/**
 * Build a query string from a params object.
 * Supports nested keys like { 'filter[category_id]': 3 }.
 * Strips null/undefined values.
 */
function buildQuery(params) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') {
      searchParams.set(key, String(value));
    }
  }
  const str = searchParams.toString();
  return str ? `?${str}` : '';
}

/**
 * Build common headers including auth token and cart session.
 */
function buildHeaders(extra = {}) {
  const headers = { 'Accept': 'application/json', ...extra };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  headers['X-Cart-Session'] = getCartSession();
  return headers;
}

/**
 * Handle error responses consistently.
 */
async function handleError(response) {
  const error = new Error(`API Error: ${response.status} ${response.statusText}`);
  error.status = response.status;
  try { error.body = await response.json(); } catch { /* no JSON body */ }
  throw error;
}

/**
 * Make a GET request to the API.
 */
export async function get(endpoint, params = {}) {
  const url = `${API_BASE}${endpoint}${buildQuery(params)}`;
  const response = await fetch(url, { headers: buildHeaders() });
  if (!response.ok) await handleError(response);
  return response.json();
}

/**
 * Make a POST request to the API.
 */
export async function post(endpoint, body = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });
  if (!response.ok) await handleError(response);
  return response.json();
}

/**
 * Make a PUT request to the API.
 */
export async function put(endpoint, body = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'PUT',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });
  if (!response.ok) await handleError(response);
  return response.json();
}

/**
 * Upload a file via multipart form data.
 */
export async function upload(endpoint, formData) {
  const headers = buildHeaders();
  // Don't set Content-Type — browser will set it with boundary for multipart
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!response.ok) await handleError(response);
  return response.json();
}

/**
 * Make a DELETE request to the API.
 */
export async function del(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'DELETE',
    headers: buildHeaders(),
  });
  if (!response.ok) await handleError(response);
  if (response.status === 204) return {};
  return response.json();
}
