/**
 * Text Overlay — add text on the garment design
 * Text is stored separately from the image for editability.
 */
import { el, qs } from '../../utils/dom.js';

const FONTS = [
  { label: 'Sans Serif', value: 'system-ui, sans-serif' },
  { label: 'Serif', value: 'Georgia, serif' },
  { label: 'Monospace', value: 'ui-monospace, monospace' },
  { label: 'Handwritten', value: 'cursive' },
];

const PRESET_TEXTS = [
  'In Loving Memory',
  'Forever in Our Hearts',
  'Best Friend',
  'Custom Text...',
];

/**
 * Render text overlay controls.
 * @param {string} containerSelector
 * @param {Object|null} currentText - { content, fontFamily, fontSize, color }
 * @param {Function} onApply - Called with text object or null (to remove)
 * @param {Function} onCancel
 */
export function renderTextOverlay(containerSelector, currentText, onApply, onCancel) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  let text = {
    content: currentText?.content || '',
    fontFamily: currentText?.fontFamily || FONTS[0].value,
    fontSize: currentText?.fontSize || 24,
    color: currentText?.color || '#FFFFFF',
  };

  // Text input
  const textInput = el('input', {
    type: 'text',
    class: 'text-overlay__input auth-form__input',
    placeholder: 'Enter your text...',
    value: text.content,
    maxlength: '60',
  });
  textInput.addEventListener('input', () => { text.content = textInput.value; updatePreview(); });

  // Preset buttons
  const presets = el('div', { class: 'text-overlay__presets' },
    ...PRESET_TEXTS.map(preset => {
      const btn = el('button', { class: 'text-overlay__preset btn btn--outline btn--sm' }, preset);
      btn.addEventListener('click', () => {
        if (preset === 'Custom Text...') {
          textInput.focus();
        } else {
          text.content = preset;
          textInput.value = preset;
          updatePreview();
        }
      });
      return btn;
    })
  );

  // Font selector
  const fontSelect = el('select', { class: 'text-overlay__font-select auth-form__input' });
  FONTS.forEach(font => {
    const opt = el('option', { value: font.value }, font.label);
    if (font.value === text.fontFamily) opt.selected = true;
    fontSelect.appendChild(opt);
  });
  fontSelect.addEventListener('change', () => { text.fontFamily = fontSelect.value; updatePreview(); });

  // Size slider
  const sizeValue = el('span', { class: 'adjustments__value' }, `${text.fontSize}px`);
  const sizeSlider = el('input', {
    type: 'range', min: '12', max: '60', value: String(text.fontSize),
    class: 'adjustments__slider',
  });
  sizeSlider.addEventListener('input', () => {
    text.fontSize = parseInt(sizeSlider.value, 10);
    sizeValue.textContent = `${text.fontSize}px`;
    updatePreview();
  });

  // Color picker
  const colorInput = el('input', {
    type: 'color',
    class: 'text-overlay__color',
    value: text.color,
  });
  colorInput.addEventListener('input', () => { text.color = colorInput.value; updatePreview(); });

  // Live preview
  const previewText = el('div', {
    class: 'text-overlay__preview',
    style: `font-family:${text.fontFamily};font-size:${text.fontSize}px;color:${text.color}`,
  }, text.content || 'Preview text');

  function updatePreview() {
    previewText.textContent = text.content || 'Preview text';
    previewText.style.fontFamily = text.fontFamily;
    previewText.style.fontSize = `${text.fontSize}px`;
    previewText.style.color = text.color;
  }

  // Buttons
  const applyBtn = el('button', { class: 'btn btn--primary btn--sm' }, 'Apply Text');
  const removeBtn = el('button', { class: 'btn btn--outline btn--sm' }, 'Remove Text');
  const cancelBtn = el('button', { class: 'btn btn--outline btn--sm' }, 'Cancel');

  applyBtn.addEventListener('click', () => {
    if (!text.content.trim()) { onApply(null); return; }
    onApply({ ...text });
  });
  removeBtn.addEventListener('click', () => onApply(null));
  cancelBtn.addEventListener('click', onCancel);

  const panel = el('div', { class: 'text-overlay-panel' },
    presets,
    el('div', { class: 'text-overlay__field' },
      el('label', { class: 'adjustments__label' }, 'Text'),
      textInput,
    ),
    el('div', { class: 'text-overlay__row' },
      el('div', { class: 'text-overlay__field' },
        el('label', { class: 'adjustments__label' }, 'Font'),
        fontSelect,
      ),
      el('div', { class: 'text-overlay__field' },
        el('label', { class: 'adjustments__label' }, 'Color'),
        colorInput,
      ),
    ),
    el('div', { class: 'text-overlay__field' },
      el('label', { class: 'adjustments__label' }, 'Size'),
      el('div', { style: 'display:flex;align-items:center;gap:0.5rem' }, sizeSlider, sizeValue),
    ),
    previewText,
    el('div', { class: 'text-overlay__actions' }, applyBtn, removeBtn, cancelBtn),
  );

  container.appendChild(panel);
}
