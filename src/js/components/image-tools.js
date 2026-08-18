/**
 * Image Tools — toolbar with processing tools
 * Appears after image upload. Each tool opens an inline panel.
 */
import { el, qs } from '../utils/dom.js';
import { removeBackground } from './tools/bg-remove.js';
import { renderCropTool } from './tools/crop-tool.js';
import { renderFilterPanel } from './tools/filters.js';
import { renderAdjustments } from './tools/adjustments.js';
import { renderTextOverlay } from './tools/text-overlay.js';

const TOOLS = [
  { key: 'bg-remove', label: 'Remove BG', icon: bgRemoveSvg },
  { key: 'crop', label: 'Crop', icon: cropSvg },
  { key: 'filters', label: 'Filters', icon: filtersSvg },
  { key: 'adjust', label: 'Adjust', icon: adjustSvg },
  { key: 'text', label: 'Text', icon: textSvg },
  { key: 'reset', label: 'Reset', icon: resetSvg },
  { key: 'remove', label: 'Remove', icon: removeSvg },
];

/**
 * Render the image tools toolbar.
 * @param {string} containerSelector
 * @param {string} imageDataUrl - current image
 * @param {string|null} originalDataUrl - original for reset
 * @param {Function} onImageProcessed - Called with { dataUrl } when image changes
 * @param {Function} onTextApplied - Called with text object or null
 * @param {Object} options - { side, currentText, onImageRemoved }
 */
export function renderImageTools(containerSelector, imageDataUrl, originalDataUrl, onImageProcessed, onTextApplied, options = {}) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  if (!imageDataUrl) return;

  let activeTool = null;
  let bgRemoveHandle = null;

  // Toolbar buttons
  const toolbar = el('div', { class: 'image-tools__bar' });

  TOOLS.forEach(tool => {
    const btn = el('button', {
      class: 'image-tools__btn',
      dataset: { tool: tool.key },
      title: tool.label,
    },
      el('span', { class: 'image-tools__icon', html: tool.icon() }),
      el('span', { class: 'image-tools__label' }, tool.label),
    );

    btn.addEventListener('click', () => handleToolClick(tool.key));
    toolbar.appendChild(btn);
  });

  // Panel area (tools render here)
  const panel = el('div', { class: 'image-tools__panel' });

  // Progress overlay (for bg removal)
  const progressOverlay = el('div', { class: 'image-tools__progress', hidden: true },
    el('div', { class: 'image-tools__progress-bar' },
      el('div', { class: 'image-tools__progress-fill', id: 'bg-progress-fill' }),
    ),
    el('p', { class: 'image-tools__progress-msg', id: 'bg-progress-msg' }, 'Processing...'),
    el('button', { class: 'btn btn--outline btn--sm', id: 'bg-cancel-btn' }, 'Cancel'),
  );

  container.appendChild(el('div', { class: 'image-tools' }, toolbar, progressOverlay, panel));

  function handleToolClick(key) {
    // Close any active tool
    panel.innerHTML = '';
    setActiveButton(key === activeTool ? null : key);

    if (key === activeTool) { activeTool = null; return; }
    activeTool = key;

    switch (key) {
      case 'bg-remove':
        handleBgRemove();
        break;
      case 'crop':
        if (!panel.id) panel.id = 'image-tools-panel-' + Date.now();
        renderCropTool(`#${panel.id}`, imageDataUrl,
          (croppedUrl) => { closeTool(); onImageProcessed({ dataUrl: croppedUrl }); },
          closeTool
        );
        break;
      case 'filters':
        if (!panel.id) panel.id = 'image-tools-panel-' + Date.now();
        renderFilterPanel(`#${panel.id}`, imageDataUrl,
          (filteredUrl) => { closeTool(); onImageProcessed({ dataUrl: filteredUrl }); },
          closeTool
        );
        break;
      case 'adjust':
        if (!panel.id) panel.id = 'image-tools-panel-' + Date.now();
        renderAdjustments(`#${panel.id}`, imageDataUrl,
          (adjustedUrl) => { closeTool(); onImageProcessed({ dataUrl: adjustedUrl }); },
          closeTool
        );
        break;
      case 'text':
        if (!panel.id) panel.id = 'image-tools-panel-' + Date.now();
        renderTextOverlay(`#${panel.id}`, options.currentText || null,
          (textObj) => { closeTool(); if (onTextApplied) onTextApplied(textObj); },
          closeTool
        );
        break;
      case 'reset':
        if (originalDataUrl) {
          onImageProcessed({ dataUrl: originalDataUrl });
        }
        closeTool();
        break;
      case 'remove':
        if (options.onImageRemoved) {
          options.onImageRemoved();
        }
        closeTool();
        break;
    }
  }

  function handleBgRemove() {
    progressOverlay.hidden = false;
    panel.innerHTML = '';

    const fill = qs('#bg-progress-fill', container);
    const msg = qs('#bg-progress-msg', container);
    const cancelBtn = qs('#bg-cancel-btn', container);

    if (fill) fill.style.width = '0%';
    if (msg) msg.textContent = 'Initializing...';

    bgRemoveHandle = removeBackground(
      imageDataUrl,
      (resultUrl) => {
        progressOverlay.hidden = true;
        activeTool = null;
        setActiveButton(null);
        onImageProcessed({ dataUrl: resultUrl });
      },
      ({ progress, message }) => {
        if (fill) fill.style.width = `${Math.round(progress * 100)}%`;
        if (msg) msg.textContent = message;
      },
      (error) => {
        progressOverlay.hidden = true;
        activeTool = null;
        setActiveButton(null);
        // Show error in panel
        panel.innerHTML = '';
        panel.appendChild(el('p', { class: 'image-tools__error' }, error));
      }
    );

    if (cancelBtn) {
      cancelBtn.onclick = () => {
        if (bgRemoveHandle) bgRemoveHandle.cancel();
        progressOverlay.hidden = true;
        activeTool = null;
        setActiveButton(null);
      };
    }
  }

  function closeTool() {
    panel.innerHTML = '';
    activeTool = null;
    setActiveButton(null);
  }

  function setActiveButton(key) {
    toolbar.querySelectorAll('.image-tools__btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tool === key);
    });
  }
}

// ============================================
// Tool icon SVGs
// ============================================

function bgRemoveSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/><circle cx="12" cy="12" r="3"/></svg>';
}

function cropSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2v4H2"/><path d="M18 22v-4h4"/><rect x="6" y="6" width="12" height="12" rx="1"/></svg>';
}

function filtersSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>';
}

function adjustSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>';
}

function textSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>';
}

function resetSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 105.17-8.95L1 10"/></svg>';
}

function removeSvg() {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>';
}
