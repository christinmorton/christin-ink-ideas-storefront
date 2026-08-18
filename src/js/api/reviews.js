/**
 * Reviews API calls
 */
import { get } from './client.js';

/**
 * Fetch approved reviews for a product.
 *
 * @param {string} slug - Product slug
 * @param {number} [page=1]
 * @param {number} [perPage=10]
 * @returns {Promise<{data: Array, meta: Object}>}
 */
export function getProductReviews(slug, page = 1, perPage = 10) {
  return get(`/products/${slug}/reviews`, { page, per_page: perPage });
}
