/**
 * Coupon API calls
 */
import { post } from './client.js';

export function validateCoupon(code, subtotal) {
  return post('/coupons/validate', {
    code,
    subtotal: String(subtotal),
  });
}
