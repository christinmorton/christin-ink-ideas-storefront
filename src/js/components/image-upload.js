/**
 * Image Upload — drag-and-drop zone with file input fallback
 * Validates format, size, and resolution. Resizes before returning.
 * Supports front/back side context and "uses front image" state.
 */
import { el, qs } from '../utils/dom.js';
import { resizeImage } from '../utils/image-resize.js';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4 MB
const MIN_DIMENSION = 600; // px

/**
 * Render the image upload component.
 * @param {string} containerSelector
 * @param {Function} onImageReady - Called with { dataUrl, name, width, height }
 * @param {string|null} existingImage - Data URL of a previously uploaded image
 * @param {Object} options - { side: 'front'|'back', usesFrontImage: boolean, frontImageUrl: string|null }
 */
export function renderImageUpload(containerSelector, onImageReady, existingImage = null, options = {}) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  const { side = 'front', usesFrontImage = false, frontImageUrl = null } = options;

  // Back side using front image — show special state
  if (side === 'back' && usesFrontImage && frontImageUrl) {
    renderUsesFrontState(container, frontImageUrl, onImageReady, containerSelector);
    return;
  }

  // If we already have an image, show the preview state
  if (existingImage) {
    renderPreview(container, existingImage, onImageReady, containerSelector);
    return;
  }

  const inputId = `image-upload-input-${side}`;
  const fileInput = el('input', {
    type: 'file',
    accept: ACCEPTED_TYPES.join(','),
    class: 'image-upload__input',
    id: inputId,
  });

  const dropzone = el('div', { class: 'image-upload__dropzone' },
    el('div', { class: 'image-upload__icon', html: uploadSvg() }),
    el('p', { class: 'image-upload__text' }, side === 'back' ? 'Upload back image' : 'Drag & drop your photo here'),
    el('p', { class: 'image-upload__subtext' }, 'or'),
    el('label', { class: 'image-upload__browse-btn btn btn--outline', for: inputId }, 'Browse Files'),
    el('p', { class: 'image-upload__hint' }, 'JPEG, PNG, or WebP \u2022 Max 4MB \u2022 Min 600\u00D7600px'),
  );

  const errorEl = el('div', { class: 'image-upload__error', 'aria-live': 'polite' });

  dropzone.appendChild(fileInput);
  container.appendChild(el('div', { class: 'image-upload' }, dropzone, errorEl));

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) processFile(fileInput.files[0], container, errorEl, onImageReady, containerSelector);
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('is-dragover');
  });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file, container, errorEl, onImageReady, containerSelector);
  });
}

async function processFile(file, container, errorEl, onImageReady, containerSelector) {
  errorEl.textContent = '';

  if (!ACCEPTED_TYPES.includes(file.type)) {
    errorEl.textContent = 'Please upload a JPEG, PNG, or WebP image.';
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    errorEl.textContent = 'Image must be under 4MB.';
    return;
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const dims = await getImageDimensions(rawDataUrl);

  if (dims.width < MIN_DIMENSION || dims.height < MIN_DIMENSION) {
    errorEl.textContent = `Image must be at least ${MIN_DIMENSION}\u00D7${MIN_DIMENSION}px. Yours is ${dims.width}\u00D7${dims.height}px.`;
    return;
  }

  const resized = await resizeImage(rawDataUrl);

  renderPreview(container, resized.dataUrl, onImageReady, containerSelector);
  onImageReady({
    dataUrl: resized.dataUrl,
    name: file.name,
    width: resized.width,
    height: resized.height,
  });
}

function renderPreview(container, dataUrl, onImageReady, containerSelector) {
  container.innerHTML = '';

  const changeBtn = el('button', { class: 'image-upload__change-btn btn btn--outline btn--sm' }, 'Change Image');

  const preview = el('div', { class: 'image-upload image-upload--has-preview' },
    el('div', { class: 'image-upload__preview' },
      el('img', { src: dataUrl, alt: 'Your uploaded image', class: 'image-upload__preview-img' }),
    ),
    changeBtn,
  );

  container.appendChild(preview);

  changeBtn.addEventListener('click', () => {
    renderImageUpload(containerSelector, onImageReady);
  });
}

function renderUsesFrontState(container, frontImageUrl, onImageReady, containerSelector) {
  container.innerHTML = '';

  const uploadDifferent = el('button', { class: 'image-upload__change-btn btn btn--outline btn--sm' }, 'Upload Different Image');

  const state = el('div', { class: 'image-upload image-upload--uses-front' },
    el('div', { class: 'image-upload__preview' },
      el('img', { src: frontImageUrl, alt: 'Using front image', class: 'image-upload__preview-img' }),
    ),
    el('span', { class: 'image-upload__uses-front-label' }, 'Using front image'),
    uploadDifferent,
  );

  container.appendChild(state);

  uploadDifferent.addEventListener('click', () => {
    renderImageUpload(containerSelector, onImageReady, null, { side: 'back' });
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function getImageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = dataUrl;
  });
}

function uploadSvg() {
  return '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
}
