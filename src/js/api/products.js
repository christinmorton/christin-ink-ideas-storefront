/**
 * Product API calls
 */
import { get } from './client.js';

/**
 * Fetch paginated products with optional filters and sort.
 *
 * @param {Object} opts
 * @param {number}  [opts.page=1]
 * @param {string}  [opts.sort='-created_at']
 * @param {number}  [opts.perPage=12]
 * @param {number}  [opts.categoryId]
 * @param {string}  [opts.search]
 * @param {string}  [opts.include='media,category']
 * @returns {Promise<{data: Array, meta: Object}>}
 */
export function getProducts({
  page = 1,
  sort = '-created_at',
  perPage = 12,
  categoryId,
  search,
  include = 'media,category',
} = {}) {
  const params = {
    page,
    sort,
    per_page: perPage,
    include,
  };

  if (categoryId) params['filter[category_id]'] = categoryId;
  if (search) params['filter[search]'] = search;

  return get('/products', params);
}

/**
 * Fetch featured products for the homepage.
 * Falls back to newest if no featured flag exists.
 *
 * @param {number} [limit=4]
 * @returns {Promise<{data: Array, meta: Object}>}
 */
export function getFeaturedProducts(limit = 4) {
  return get('/products', {
    'filter[is_featured]': 1,
    sort: '-created_at',
    per_page: limit,
    include: 'media,category',
  });
}

/**
 * Fetch a single product by slug.
 *
 * @param {string} slug
 * @returns {Promise<{data: Object}>}
 */
export function getProduct(slug) {
  return get(`/products/${slug}`);
}
