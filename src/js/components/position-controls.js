/**
 * Position Controls — scale slider + nudge buttons for image placement
 */
import { el, qs } from '../utils/dom.js';

const NUDGE_STEP = 2; // percent per nudge

/**
 * Render position/scale controls for the mockup preview.
 * @param {string} containerSelector
 * @param {Object} currentPosition - { x, y, scale }
 * @param {Function} onChange - Called with updated { x, y, scale }
 */
export function renderPositionControls(containerSelector, currentPosition, onChange) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  let pos = { ...currentPosition };

  const emit = () => onChange({ ...pos });

  // Scale slider
  const scaleValue = el('span', { class: 'position-controls__value' }, `${Math.round(pos.scale * 100)}%`);
  const scaleSlider = el('input', {
    type: 'range',
    min: '50',
    max: '200',
    value: String(Math.round(pos.scale * 100)),
    class: 'position-controls__slider',
    'aria-label': 'Image scale',
  });

  scaleSlider.addEventListener('input', () => {
    pos.scale = parseInt(scaleSlider.value, 10) / 100;
    scaleValue.textContent = `${scaleSlider.value}%`;
    emit();
  });

  const scaleRow = el('div', { class: 'position-controls__row' },
    el('label', { class: 'position-controls__label' }, 'Scale'),
    scaleSlider,
    scaleValue,
  );

  // Nudge buttons
  const makeNudge = (label, ariaLabel, dx, dy) => {
    const btn = el('button', {
      class: 'position-controls__nudge',
      'aria-label': ariaLabel,
      html: label,
    });
    btn.addEventListener('click', () => {
      pos.x = Math.min(100, Math.max(0, pos.x + dx));
      pos.y = Math.min(100, Math.max(0, pos.y + dy));
      emit();
    });
    return btn;
  };

  const centerBtn = el('button', { class: 'position-controls__center-btn btn btn--outline' }, 'Center');
  centerBtn.addEventListener('click', () => {
    pos.x = 50;
    pos.y = 45;
    pos.scale = 1.0;
    scaleSlider.value = '100';
    scaleValue.textContent = '100%';
    emit();
  });

  const nudgeGrid = el('div', { class: 'position-controls__nudge-grid' },
    el('div', {}), // empty top-left
    makeNudge('\u25B2', 'Move up', 0, -NUDGE_STEP),
    el('div', {}), // empty top-right
    makeNudge('\u25C0', 'Move left', -NUDGE_STEP, 0),
    centerBtn,
    makeNudge('\u25B6', 'Move right', NUDGE_STEP, 0),
    el('div', {}), // empty bottom-left
    makeNudge('\u25BC', 'Move down', 0, NUDGE_STEP),
    el('div', {}), // empty bottom-right
  );

  const positionRow = el('div', { class: 'position-controls__row' },
    el('label', { class: 'position-controls__label' }, 'Position'),
    nudgeGrid,
  );

  container.appendChild(el('div', { class: 'position-controls' }, scaleRow, positionRow));
}
