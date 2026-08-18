/**
 * Customize Page — the core design experience.
 * Upload image → placement (front/back) → garment → size/color → add to cart.
 */
import '../styles/base.css';

import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { renderImageUpload } from './components/image-upload.js';
import { renderGarmentSelector } from './components/garment-selector.js';
import { renderMockupPreview, updateMockupPosition } from './components/mockup-preview.js';
import { renderPositionControls } from './components/position-controls.js';
import { renderViewTabs } from './components/view-tabs.js';
import { renderPlacementSelector } from './components/placement-selector.js';
import { renderImageTools } from './components/image-tools.js';
import { showToast } from './components/toast.js';
import { el, qs } from './utils/dom.js';
import { formatPrice } from './utils/format.js';
import {
  getDesign, setDesign, clearDesign, isDesignComplete,
  setCustomImage, setOriginal, getOriginal,
} from './stores/design.js';
import { GARMENTS, SIZES, COLORS, getVariantId } from './data/garments.js';
import { addCartItem, uploadDesignImage } from './api/cart.js';
import { setCartCount, getCartCount } from './stores/cart.js';

document.addEventListener('DOMContentLoaded', () => {
  renderNav('#nav-container');
  renderFooter('#footer-container');

  const design = getDesign();

  // View tabs (front/back)
  renderViewTabs('#view-tabs-container', design.activeView, design.placement, handleViewTabChange);

  // Mockup preview
  renderMockupPreview('#mockup-container', design);

  // Position controls (for active view)
  if (design[design.activeView]?.imageDataUrl) {
    renderPositionControls('#position-controls-container', design[design.activeView].position, handlePositionChange);
  }

  // Front image upload
  renderImageUpload('#upload-container', handleFrontImageReady, design.front.imageDataUrl, { side: 'front' });

  // Image tools (shown when front image exists)
  refreshImageTools(design);

  // Placement selector
  renderPlacementSelector('#placement-container', design.placement, handlePlacementChange);

  // Back upload (conditionally shown)
  refreshBackUpload(design);

  // Garment selector
  renderGarmentSelector('#garment-container', design.garmentType, handleGarmentChange);

  // Size & color pickers
  renderSizeColorPicker(design);

  // Price display
  updatePrice();

  // Add-to-cart button
  updateAddToCartState();
  qs('#add-to-cart-btn').addEventListener('click', handleAddToCart);
});

// ============================================
// Image handlers
// ============================================

function handleFrontImageReady({ dataUrl, name, width, height }) {
  // Save original for undo (sessionStorage)
  setOriginal('front', dataUrl);

  setDesign({ front: { imageDataUrl: dataUrl, imageName: name } });
  const design = getDesign();
  renderMockupPreview('#mockup-container', design);
  renderPositionControls('#position-controls-container', design.front.position, handlePositionChange);
  refreshImageTools(design);

  // If back is using front image, refresh back upload display
  if (design.back.usesFrontImage) {
    refreshBackUpload(design);
    if (design.activeView === 'back') {
      renderMockupPreview('#mockup-container', design);
    }
  }

  updateAddToCartState();
}

function handleBackImageReady({ dataUrl, name, width, height }) {
  setOriginal('back', dataUrl);
  setDesign({ back: { imageDataUrl: dataUrl, imageName: name, usesFrontImage: false } });
  const design = getDesign();

  if (design.activeView === 'back') {
    renderMockupPreview('#mockup-container', design);
    renderPositionControls('#position-controls-container', design.back.position, handlePositionChange);
  }
  updateAddToCartState();
}

// ============================================
// Placement & view handlers
// ============================================

function handlePlacementChange(placement) {
  const design = getDesign();
  const updates = { placement };

  // Switch active view to match placement if current view becomes invalid
  if (placement === 'front' && design.activeView === 'back') {
    updates.activeView = 'front';
  } else if (placement === 'back' && design.activeView === 'front') {
    updates.activeView = 'back';
  }

  setDesign(updates);
  const updated = getDesign();

  renderViewTabs('#view-tabs-container', updated.activeView, updated.placement, handleViewTabChange);
  renderMockupPreview('#mockup-container', updated);
  refreshBackUpload(updated);
  refreshPositionControls(updated);
  updateAddToCartState();
}

function handleViewTabChange(view) {
  setDesign({ activeView: view });
  const design = getDesign();

  renderViewTabs('#view-tabs-container', view, design.placement, handleViewTabChange);
  renderMockupPreview('#mockup-container', design);
  refreshPositionControls(design);
}

// ============================================
// Garment, position, size/color handlers
// ============================================

function handleGarmentChange(garmentType) {
  setDesign({ garmentType });
  const design = getDesign();
  renderMockupPreview('#mockup-container', design);
  updatePrice();
  updateAddToCartState();
}

function handlePositionChange(position) {
  const design = getDesign();
  const view = design.activeView;
  setDesign({ [view]: { position } });
  updateMockupPosition('#mockup-container', position);
}

function handleSizeChange(size) {
  setDesign({ size });
  updateAddToCartState();
}

function handleColorChange(colorValue) {
  setDesign({ color: colorValue });
  const design = getDesign();
  renderMockupPreview('#mockup-container', design);
  refreshPositionControls(design);
  updateAddToCartState();
}

// ============================================
// UI refresh helpers
// ============================================

function refreshImageTools(design) {
  const view = design.activeView;
  const sideData = design[view];
  const original = getOriginal(view);

  renderImageTools(
    '#image-tools-container',
    sideData?.imageDataUrl || null,
    original,
    (result) => handleImageProcessed(view, result),
    (textObj) => handleTextApplied(view, textObj),
    { side: view, onImageRemoved: () => handleImageRemoved(view) }
  );
}

function handleImageProcessed(side, { dataUrl }) {
  setDesign({ [side]: { imageDataUrl: dataUrl } });
  const design = getDesign();
  renderMockupPreview('#mockup-container', design);
  refreshImageTools(design);

  // If back mirrors front and we changed front, update back too
  if (side === 'front' && design.back.usesFrontImage && design.activeView === 'back') {
    renderMockupPreview('#mockup-container', design);
  }
}

function handleImageRemoved(side) {
  setDesign({ [side]: { imageDataUrl: null, imageName: null } });
  const design = getDesign();

  // Re-render upload (back to dropzone state)
  if (side === 'front') {
    renderImageUpload('#upload-container', handleFrontImageReady, null, { side: 'front' });
  } else {
    refreshBackUpload(design);
  }

  renderMockupPreview('#mockup-container', design);
  refreshImageTools(design);
  refreshPositionControls(design);
  updateAddToCartState();
}

function handleTextApplied(side, textObj) {
  // Add default position if not set
  if (textObj && textObj.x == null) {
    textObj.x = 50;
    textObj.y = 85;
  }
  setDesign({ [side]: { text: textObj } });
  const design = getDesign();
  renderMockupPreview('#mockup-container', design);
  showToast(textObj ? 'Text applied! Drag to reposition.' : 'Text removed.', 'info');
}

function refreshBackUpload(design) {
  const backContainer = qs('#back-upload-container');
  if (!backContainer) return;

  const showBack = design.placement === 'back' || design.placement === 'both';
  backContainer.hidden = !showBack;

  if (showBack) {
    const backData = design.back;
    renderImageUpload('#back-upload-container', handleBackImageReady,
      backData.usesFrontImage ? null : backData.imageDataUrl,
      {
        side: 'back',
        usesFrontImage: backData.usesFrontImage,
        frontImageUrl: design.front.imageDataUrl,
      }
    );
  }
}

function refreshPositionControls(design) {
  const sideData = design[design.activeView];
  if (sideData?.imageDataUrl) {
    renderPositionControls('#position-controls-container', sideData.position, handlePositionChange);
  } else {
    qs('#position-controls-container').innerHTML = '';
  }
}

function renderSizeColorPicker(design) {
  const container = qs('#size-color-container');
  if (!container) return;
  container.innerHTML = '';

  // Size buttons
  const sizeGroup = el('div', { class: 'variant-picker__group' },
    el('span', { class: 'variant-picker__label' }, 'Size'),
    el('div', { class: 'variant-picker__options' },
      ...SIZES.map(size => {
        const btn = el('button', {
          class: `variant-picker__size-btn ${design.size === size ? 'is-active' : ''}`,
          dataset: { size },
        }, size);
        btn.addEventListener('click', () => {
          container.querySelectorAll('.variant-picker__size-btn').forEach(b =>
            b.classList.toggle('is-active', b === btn)
          );
          handleSizeChange(size);
        });
        return btn;
      })
    )
  );

  // Color swatches
  const colorGroup = el('div', { class: 'variant-picker__group' },
    el('span', { class: 'variant-picker__label' }, 'Color'),
    el('div', { class: 'variant-picker__options' },
      ...COLORS.map(color => {
        const btn = el('button', {
          class: `variant-picker__color-btn ${design.color === color.value ? 'is-active' : ''}`,
          dataset: { color: color.value },
          title: color.name,
        },
          el('span', {
            class: 'variant-picker__swatch',
            style: `background-color: ${color.hex}`,
          })
        );
        btn.addEventListener('click', () => {
          container.querySelectorAll('.variant-picker__color-btn').forEach(b =>
            b.classList.toggle('is-active', b === btn)
          );
          handleColorChange(color.value);
        });
        return btn;
      })
    )
  );

  container.appendChild(sizeGroup);
  container.appendChild(colorGroup);
}

function updatePrice() {
  const priceEl = qs('#price-display');
  if (!priceEl) return;
  const design = getDesign();
  const garment = GARMENTS[design.garmentType];
  priceEl.textContent = garment ? formatPrice(garment.price) : '';
}

function updateAddToCartState() {
  const btn = qs('#add-to-cart-btn');
  if (btn) btn.disabled = !isDesignComplete();
}

// ============================================
// Add to cart
// ============================================

/**
 * Convert a data URL to a Blob for file upload.
 */
function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)[1];
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

async function handleAddToCart() {
  const design = getDesign();
  const garment = GARMENTS[design.garmentType];

  if (!garment) {
    showToast('Please select a garment type.', 'error');
    return;
  }

  const variantId = getVariantId(design.garmentType, design.color, design.size);

  if (!garment.productId || !variantId) {
    showToast('Unable to find this product variant. Please try a different size or color.', 'error');
    return;
  }

  const btn = qs('#add-to-cart-btn');
  btn.disabled = true;
  btn.textContent = 'Uploading design...';

  try {
    // Upload design images to the server
    const customDesign = {
      placement: design.placement,
      garment_type: design.garmentType,
      color: design.color,
      front: null,
      back: null,
    };

    // Upload front image
    if (design.front.imageDataUrl) {
      const frontBlob = dataUrlToBlob(design.front.imageDataUrl);
      const frontResult = await uploadDesignImage(frontBlob, 'front');
      customDesign.front = {
        image_url: frontResult.data.url,
        image_path: frontResult.data.path,
        position: design.front.position || { x: 50, y: 50, scale: 100 },
        text: design.front.text || null,
      };
    }

    // Upload back image (if separate back image exists)
    if (design.placement !== 'front' && design.back.imageDataUrl && !design.back.usesFrontImage) {
      const backBlob = dataUrlToBlob(design.back.imageDataUrl);
      const backResult = await uploadDesignImage(backBlob, 'back');
      customDesign.back = {
        image_url: backResult.data.url,
        image_path: backResult.data.path,
        position: design.back.position || { x: 50, y: 50, scale: 100 },
        text: design.back.text || null,
      };
    } else if (design.placement !== 'front' && design.back.usesFrontImage && customDesign.front) {
      // Back uses front image — reference same upload
      customDesign.back = {
        image_url: customDesign.front.image_url,
        image_path: customDesign.front.image_path,
        position: design.back.position || { x: 50, y: 50, scale: 100 },
        text: design.back.text || null,
      };
    }

    btn.textContent = 'Adding to cart...';

    const response = await addCartItem(garment.productId, 1, variantId, null, customDesign);

    // Also store local copy for cart preview display
    if (response?.data?.id && design.front.imageDataUrl) {
      setCustomImage(response.data.id, design.front.imageDataUrl);
    }

    setCartCount(getCartCount() + 1);
    clearDesign();
    showToast('Added to cart!', 'success');

    setTimeout(() => { window.location.href = '/cart/'; }, 600);
  } catch (err) {
    console.error('Add to cart error:', err);
    const message = err.body?.message || err.message || 'Failed to add to cart. Please try again.';
    showToast(message, 'error');
    btn.disabled = false;
    btn.textContent = 'Add to Cart';
  }
}
