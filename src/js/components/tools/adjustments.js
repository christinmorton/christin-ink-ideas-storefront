/**
 * Adjustments — brightness and contrast sliders
 * Real-time preview via CSS filter, commit via Canvas.
 */
import { el, qs } from '../../utils/dom.js';

/**
 * Render brightness/contrast adjustment panel.
 * @param {string} containerSelector
 * @param {string} imageDataUrl
 * @param {Function} onApply - Called with adjusted data URL
 * @param {Function} onCancel
 */
export function renderAdjustments(containerSelector, imageDataUrl, onApply, onCancel) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  let brightness = 0;  // -100 to +100
  let contrast = 0;    // -100 to +100

  // Preview image
  const previewImg = el('img', {
    src: imageDataUrl,
    class: 'adjustments__preview',
    alt: 'Adjustment preview',
  });

  function updatePreview() {
    // CSS filter for real-time preview (cheap, no pixel manipulation)
    const b = 1 + brightness / 100;  // 0 to 2
    const c = 1 + contrast / 100;    // 0 to 2
    previewImg.style.filter = `brightness(${b}) contrast(${c})`;
  }

  // Brightness slider
  const brightnessValue = el('span', { class: 'adjustments__value' }, '0');
  const brightnessSlider = el('input', {
    type: 'range', min: '-100', max: '100', value: '0',
    class: 'adjustments__slider',
    'aria-label': 'Brightness',
  });
  brightnessSlider.addEventListener('input', () => {
    brightness = parseInt(brightnessSlider.value, 10);
    brightnessValue.textContent = brightness > 0 ? `+${brightness}` : String(brightness);
    updatePreview();
  });

  // Contrast slider
  const contrastValue = el('span', { class: 'adjustments__value' }, '0');
  const contrastSlider = el('input', {
    type: 'range', min: '-100', max: '100', value: '0',
    class: 'adjustments__slider',
    'aria-label': 'Contrast',
  });
  contrastSlider.addEventListener('input', () => {
    contrast = parseInt(contrastSlider.value, 10);
    contrastValue.textContent = contrast > 0 ? `+${contrast}` : String(contrast);
    updatePreview();
  });

  const applyBtn = el('button', { class: 'btn btn--primary btn--sm' }, 'Apply');
  const cancelBtn = el('button', { class: 'btn btn--outline btn--sm' }, 'Cancel');

  applyBtn.addEventListener('click', () => {
    if (brightness === 0 && contrast === 0) {
      onApply(imageDataUrl);
      return;
    }

    // Commit via canvas pixel manipulation
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');

      // Apply via canvas filter (supported in modern browsers)
      const b = 1 + brightness / 100;
      const c = 1 + contrast / 100;
      ctx.filter = `brightness(${b}) contrast(${c})`;
      ctx.drawImage(img, 0, 0);

      onApply(canvas.toDataURL('image/jpeg', 0.90));
    };
    img.src = imageDataUrl;
  });

  cancelBtn.addEventListener('click', onCancel);

  const panel = el('div', { class: 'adjustments-panel' },
    el('div', { class: 'adjustments__preview-wrap' }, previewImg),
    el('div', { class: 'adjustments__control' },
      el('label', { class: 'adjustments__label' }, 'Brightness'),
      brightnessSlider, brightnessValue,
    ),
    el('div', { class: 'adjustments__control' },
      el('label', { class: 'adjustments__label' }, 'Contrast'),
      contrastSlider, contrastValue,
    ),
    el('div', { class: 'adjustments__actions' }, applyBtn, cancelBtn),
  );

  container.appendChild(panel);
}
