/**
 * Cart API calls
 */
import { get, post, put, del, upload } from './client.js';

export function getCart() {
  return get('/cart');
}

export function addCartItem(productId, quantity = 1, productVariantId = null, productLicenseTierId = null, customDesign = null) {
  const body = { product_id: productId, quantity };
  if (productVariantId) body.product_variant_id = productVariantId;
  if (productLicenseTierId) body.product_license_tier_id = productLicenseTierId;
  if (customDesign) body.custom_design = customDesign;
  return post('/cart/items', body);
}

export function updateCartItem(cartItemId, quantity) {
  return put(`/cart/items/${cartItemId}`, { quantity });
}

export function removeCartItem(cartItemId) {
  return del(`/cart/items/${cartItemId}`);
}

export function clearCart() {
  return del('/cart');
}

export function refreshCartPrices() {
  return post('/cart/refresh-prices');
}

/**
 * Upload a design image and get a server-side URL.
 * @param {Blob|File} imageBlob - The image file or blob
 * @param {'front'|'back'} side - Which side of the garment
 * @returns {Promise<{data: {path: string, url: string, side: string}}>}
 */
export function uploadDesignImage(imageBlob, side) {
  const formData = new FormData();
  formData.append('image', imageBlob, `design-${side}.png`);
  formData.append('side', side);
  return upload('/designs/upload', formData);
}
