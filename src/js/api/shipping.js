/**
 * Shipping API calls
 */
import { post } from './client.js';

export function estimateShipping(countryCode, subtotal) {
  return post('/shipping/estimate', {
    country_code: countryCode,
    subtotal: String(subtotal),
  });
}
