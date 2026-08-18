/**
 * Crop Tool — draggable selection rectangle on a canvas
 * Uses pointer events for mobile compatibility.
 */
import { el, qs } from '../../utils/dom.js';

/**
 * Render an inline crop tool.
 * @param {string} containerSelector
 * @param {string} imageDataUrl
 * @param {Function} onCrop - Called with cropped data URL
 * @param {Function} onCancel
 */
export function renderCropTool(containerSelector, imageDataUrl, onCrop, onCancel) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  const img = new Image();
  img.onload = () => {
    // Scale image to fit container (max 500px wide)
    const maxW = Math.min(500, container.clientWidth - 32);
    const ratio = Math.min(maxW / img.width, 400 / img.height);
    const displayW = Math.round(img.width * ratio);
    const displayH = Math.round(img.height * ratio);

    const canvas = document.createElement('canvas');
    canvas.width = displayW;
    canvas.height = displayH;
    canvas.className = 'crop-tool__canvas';
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, displayW, displayH);

    // Selection state (start at 10% inset)
    let sel = {
      x: Math.round(displayW * 0.1),
      y: Math.round(displayH * 0.1),
      w: Math.round(displayW * 0.8),
      h: Math.round(displayH * 0.8),
    };
    let dragging = null; // null | 'move' | 'nw' | 'ne' | 'sw' | 'se'
    let dragStart = { x: 0, y: 0, sel: null };

    const overlay = el('canvas', { class: 'crop-tool__overlay' });
    overlay.width = displayW;
    overlay.height = displayH;

    function drawOverlay() {
      const octx = overlay.getContext('2d');
      octx.clearRect(0, 0, displayW, displayH);

      // Dim outside selection
      octx.fillStyle = 'rgba(0,0,0,0.5)';
      octx.fillRect(0, 0, displayW, displayH);
      octx.clearRect(sel.x, sel.y, sel.w, sel.h);

      // Selection border
      octx.strokeStyle = '#fff';
      octx.lineWidth = 2;
      octx.strokeRect(sel.x, sel.y, sel.w, sel.h);

      // Corner handles
      const handleSize = 12;
      octx.fillStyle = '#fff';
      const corners = [
        [sel.x, sel.y], [sel.x + sel.w, sel.y],
        [sel.x, sel.y + sel.h], [sel.x + sel.w, sel.y + sel.h],
      ];
      corners.forEach(([cx, cy]) => {
        octx.fillRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
      });
    }

    drawOverlay();

    function getPointerPos(e) {
      const rect = overlay.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function hitTest(pos) {
      const hs = 16; // handle hit size
      const corners = {
        nw: { x: sel.x, y: sel.y },
        ne: { x: sel.x + sel.w, y: sel.y },
        sw: { x: sel.x, y: sel.y + sel.h },
        se: { x: sel.x + sel.w, y: sel.y + sel.h },
      };
      for (const [key, corner] of Object.entries(corners)) {
        if (Math.abs(pos.x - corner.x) < hs && Math.abs(pos.y - corner.y) < hs) return key;
      }
      if (pos.x > sel.x && pos.x < sel.x + sel.w && pos.y > sel.y && pos.y < sel.y + sel.h) return 'move';
      return null;
    }

    overlay.addEventListener('pointerdown', (e) => {
      const pos = getPointerPos(e);
      dragging = hitTest(pos);
      if (dragging) {
        dragStart = { x: pos.x, y: pos.y, sel: { ...sel } };
        overlay.setPointerCapture(e.pointerId);
        e.preventDefault();
      }
    });

    overlay.addEventListener('pointermove', (e) => {
      if (!dragging) {
        // Update cursor
        const pos = getPointerPos(e);
        const hit = hitTest(pos);
        overlay.style.cursor = hit === 'move' ? 'move' : hit ? `${hit}-resize` : 'crosshair';
        return;
      }

      const pos = getPointerPos(e);
      const dx = pos.x - dragStart.x;
      const dy = pos.y - dragStart.y;
      const s = dragStart.sel;
      const minSize = 40;

      if (dragging === 'move') {
        sel.x = Math.max(0, Math.min(displayW - sel.w, s.x + dx));
        sel.y = Math.max(0, Math.min(displayH - sel.h, s.y + dy));
      } else if (dragging === 'se') {
        sel.w = Math.max(minSize, Math.min(displayW - sel.x, s.w + dx));
        sel.h = Math.max(minSize, Math.min(displayH - sel.y, s.h + dy));
      } else if (dragging === 'sw') {
        const newX = Math.max(0, Math.min(s.x + s.w - minSize, s.x + dx));
        sel.w = s.w + (s.x - newX);
        sel.x = newX;
        sel.h = Math.max(minSize, Math.min(displayH - sel.y, s.h + dy));
      } else if (dragging === 'ne') {
        sel.w = Math.max(minSize, Math.min(displayW - sel.x, s.w + dx));
        const newY = Math.max(0, Math.min(s.y + s.h - minSize, s.y + dy));
        sel.h = s.h + (s.y - newY);
        sel.y = newY;
      } else if (dragging === 'nw') {
        const newX = Math.max(0, Math.min(s.x + s.w - minSize, s.x + dx));
        sel.w = s.w + (s.x - newX);
        sel.x = newX;
        const newY = Math.max(0, Math.min(s.y + s.h - minSize, s.y + dy));
        sel.h = s.h + (s.y - newY);
        sel.y = newY;
      }

      drawOverlay();
    });

    overlay.addEventListener('pointerup', () => { dragging = null; });

    // Buttons
    const applyBtn = el('button', { class: 'btn btn--primary btn--sm' }, 'Apply Crop');
    const cancelBtn = el('button', { class: 'btn btn--outline btn--sm' }, 'Cancel');

    applyBtn.addEventListener('click', () => {
      // Map selection back to original image coordinates
      const sx = Math.round(sel.x / ratio);
      const sy = Math.round(sel.y / ratio);
      const sw = Math.round(sel.w / ratio);
      const sh = Math.round(sel.h / ratio);

      const outCanvas = document.createElement('canvas');
      outCanvas.width = sw;
      outCanvas.height = sh;
      outCanvas.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      onCrop(outCanvas.toDataURL('image/jpeg', 0.90));
    });

    cancelBtn.addEventListener('click', onCancel);

    const canvasWrap = el('div', { class: 'crop-tool__canvas-wrap', style: `width:${displayW}px;height:${displayH}px` });
    canvasWrap.appendChild(canvas);
    canvasWrap.appendChild(overlay);

    const panel = el('div', { class: 'crop-tool' },
      el('p', { class: 'crop-tool__hint' }, 'Drag to move, corners to resize'),
      canvasWrap,
      el('div', { class: 'crop-tool__actions' }, applyBtn, cancelBtn),
    );

    container.appendChild(panel);
  };
  img.src = imageDataUrl;
}
