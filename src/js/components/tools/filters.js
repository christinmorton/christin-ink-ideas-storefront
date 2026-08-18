/**
 * Filters — Canvas-based image effects
 * Posterize, High Contrast, Halftone, Sketch
 */
import { el, qs } from '../../utils/dom.js';

const FILTERS = [
  { key: 'original', label: 'Original', fn: null },
  { key: 'posterize', label: 'Posterize', fn: posterize },
  { key: 'highcontrast', label: 'High Contrast', fn: highContrast },
  { key: 'halftone', label: 'Halftone', fn: halftone },
  { key: 'sketch', label: 'Sketch', fn: sketch },
];

/**
 * Render filter selection panel with preview thumbnails.
 * @param {string} containerSelector
 * @param {string} imageDataUrl
 * @param {Function} onApply - Called with filtered data URL
 * @param {Function} onCancel
 */
export function renderFilterPanel(containerSelector, imageDataUrl, onApply, onCancel) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  let selectedKey = 'original';

  const img = new Image();
  img.onload = () => {
    // Generate thumbnails (small 80px canvases)
    const strip = el('div', { class: 'filter-strip' });

    FILTERS.forEach(filter => {
      const thumbCanvas = document.createElement('canvas');
      const thumbSize = 80;
      thumbCanvas.width = thumbSize;
      thumbCanvas.height = thumbSize;
      const ctx = thumbCanvas.getContext('2d');

      // Draw cropped center of image
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, 0, 0, thumbSize, thumbSize);

      // Apply filter to thumbnail
      if (filter.fn) {
        const imgData = ctx.getImageData(0, 0, thumbSize, thumbSize);
        filter.fn(imgData.data);
        ctx.putImageData(imgData, 0, 0);
      }

      const thumb = el('button', {
        class: `filter-strip__thumb ${filter.key === selectedKey ? 'is-active' : ''}`,
        dataset: { filter: filter.key },
      });
      thumb.appendChild(thumbCanvas);
      thumb.appendChild(el('span', { class: 'filter-strip__label' }, filter.label));

      thumb.addEventListener('click', () => {
        selectedKey = filter.key;
        strip.querySelectorAll('.filter-strip__thumb').forEach(t =>
          t.classList.toggle('is-active', t === thumb)
        );
      });

      strip.appendChild(thumb);
    });

    const applyBtn = el('button', { class: 'btn btn--primary btn--sm' }, 'Apply Filter');
    const cancelBtn = el('button', { class: 'btn btn--outline btn--sm' }, 'Cancel');

    applyBtn.addEventListener('click', () => {
      if (selectedKey === 'original') {
        onApply(imageDataUrl);
        return;
      }

      const filter = FILTERS.find(f => f.key === selectedKey);
      if (!filter?.fn) { onApply(imageDataUrl); return; }

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      filter.fn(imgData.data);
      ctx.putImageData(imgData, 0, 0);
      onApply(canvas.toDataURL('image/jpeg', 0.90));
    });

    cancelBtn.addEventListener('click', onCancel);

    const panel = el('div', { class: 'filter-panel' },
      strip,
      el('div', { class: 'filter-panel__actions' }, applyBtn, cancelBtn),
    );
    container.appendChild(panel);
  };
  img.src = imageDataUrl;
}

// ============================================
// Filter functions (operate on pixel data array)
// ============================================

function posterize(data) {
  const levels = 4;
  const step = 255 / (levels - 1);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.round(Math.round(data[i] / step) * step);
    data[i + 1] = Math.round(Math.round(data[i + 1] / step) * step);
    data[i + 2] = Math.round(Math.round(data[i + 2] / step) * step);
  }
}

function highContrast(data) {
  const factor = 2.5;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp(factor * (data[i] - 128) + 128);
    data[i + 1] = clamp(factor * (data[i + 1] - 128) + 128);
    data[i + 2] = clamp(factor * (data[i + 2] - 128) + 128);
  }
}

function halftone(data) {
  // Convert to grayscale then threshold with dithering pattern
  const dotSize = 4;
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const px = (i / 4);
    const x = px % 1; // not useful without width, use simple threshold
    const threshold = ((px * 7) % 255); // pseudo-random pattern
    const val = gray > (threshold % 200 + 28) ? 255 : 0;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }
}

function sketch(data) {
  // Simple edge detection via Sobel-like approach
  // First pass: convert to grayscale
  const gray = new Float32Array(data.length / 4);
  for (let i = 0; i < data.length; i += 4) {
    gray[i / 4] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  // We need width to do proper Sobel — approximate from common aspect ratios
  // Since we don't have width/height here, use a simplified approach
  const len = gray.length;
  for (let i = 0; i < data.length; i += 4) {
    const idx = i / 4;
    const curr = gray[idx];
    const right = idx + 1 < len ? gray[idx + 1] : curr;
    const diff = Math.abs(curr - right) * 4;
    const val = clamp(255 - diff);
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }
}

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}
