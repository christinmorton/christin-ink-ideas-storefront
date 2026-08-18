/**
 * Orders API calls
 */
import { get, post } from './client.js';

export function checkout(data) {
  return post('/orders/checkout', data);
}

export function guestCheckout(data) {
  return post('/orders/guest-checkout', data);
}

export function lookupOrder(email, orderNumber) {
  return get('/orders/lookup', { email, order_number: orderNumber });
}

export function getOrders(page = 1, perPage = 10) {
  return get('/orders', { page, per_page: perPage });
}

export function getOrder(orderId) {
  return get(`/orders/${orderId}`);
}

export function cancelOrder(orderId) {
  return post(`/orders/${orderId}/cancel`);
}

export function payOrder(orderId, successUrl, cancelUrl) {
  return post(`/orders/${orderId}/pay`, {
    success_url: successUrl,
    cancel_url: cancelUrl,
  });
}

export function getPayment(orderId) {
  return get(`/orders/${orderId}/payment`);
}
