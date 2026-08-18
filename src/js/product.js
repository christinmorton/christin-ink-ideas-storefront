/**
 * Product Detail Page — simplified for custom image store.
 * Kept for potential direct product links, but the primary flow is /customize/.
 */
import '../styles/base.css';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { renderBreadcrumb } from './components/breadcrumb.js';
import { renderVariantPicker } from './components/variant-picker.js';
import { getProduct } from './api/products.js';
import { addCartItem } from './api/cart.js';
import { getCart } from './api/cart.js';
import { setCartCount } from './stores/cart.js';
import { showToast } from './components/toast.js';
import { formatPrice } from './utils/format.js';
import { el, qs } from './utils/dom.js';

let product = null;
let selectedVariant = null;

document.addEventListener('DOMContentLoaded', async () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  const slug = new URLSearchParams(window.location.search).get('slug');
  if (!slug) {
    showError('Product not found.');
    return;
  }

  try {
    const res = await getProduct(slug);
    product = res.data;
    document.title = `${product.name} — Christin Ink Ideas`;
    renderProduct();
  } catch (e) {
    console.error(e);
    showError(e.status === 404 ? 'Product not found.' : 'Failed to load product.');
  }
});

function renderProduct() {
  // Breadcrumb
  const crumbs = [{ label: 'Home', href: '/' }];
  if (product.category) {
    crumbs.push({ label: product.category.name });
  }
  crumbs.push({ label: product.name });
  qs('#breadcrumb-container').appendChild(renderBreadcrumb(crumbs));

  // Gallery — simple primary image display
  const galleryContainer = qs('#gallery-container');
  if (galleryContainer && product.images?.length) {
    const primary = product.images.find(i => i.is_primary) || product.images[0];
    galleryContainer.appendChild(
      el('img', { src: primary.url, alt: product.name, class: 'gallery__main-image' })
    );
  }

  // Info panel
  if (product.category) {
    qs('#product-category').textContent = product.category.name;
  }
  qs('#product-title').textContent = product.name;
  qs('#product-price').textContent = formatPrice(product.base_price);

  if (product.short_description) {
    qs('#product-short-desc').textContent = product.short_description;
  } else {
    qs('#product-short-desc').hidden = true;
  }

  // Variants
  if (product.variants && product.variants.length) {
    qs('#add-to-cart-btn').disabled = true;
    qs('#add-to-cart-btn').textContent = 'Select Options';
    renderVariantPicker(product.variants, product.base_price, '#variant-container', (variant) => {
      selectedVariant = variant;
      if (variant && variant.price) {
        qs('#product-price').textContent = formatPrice(variant.price);
      } else {
        qs('#product-price').textContent = formatPrice(product.base_price);
      }
      const btn = qs('#add-to-cart-btn');
      if (!variant) {
        btn.disabled = true;
        btn.textContent = 'Select Options';
      } else if (variant.is_available === false) {
        btn.disabled = true;
        btn.textContent = 'Unavailable';
      } else {
        btn.disabled = false;
        btn.textContent = 'Add to Cart';
      }
    });
  } else {
    qs('#add-to-cart-btn').disabled = false;
  }

  // Description
  if (product.description) {
    qs('#product-description').innerHTML = product.description;
  }

  // Add to cart
  qs('#add-to-cart-btn').addEventListener('click', async () => {
    const btn = qs('#add-to-cart-btn');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Adding...';
    try {
      await addCartItem(product.id, 1, selectedVariant?.id || null);
      const { data: cart } = await getCart();
      setCartCount(cart.items_count || 0);
      showToast('Added to cart!', 'success');
      btn.textContent = 'Added!';
      setTimeout(() => { btn.textContent = origText; btn.disabled = false; }, 1500);
    } catch (e) {
      console.error(e);
      showToast('Failed to add to cart.', 'error');
      btn.textContent = origText;
      btn.disabled = false;
    }
  });
}

function showError(msg) {
  const inner = qs('.pdp__inner');
  if (inner) {
    inner.innerHTML = '';
    const errEl = document.createElement('div');
    errEl.className = 'pdp__error';
    errEl.innerHTML = `<h1>${msg}</h1><a href="/customize/" class="btn btn--outline">Create a Design</a>`;
    inner.appendChild(errEl);
  }
}
