/**
 * Mockup Preview — CSS overlay of uploaded image on garment silhouette
 * Supports front and back views with dynamic color fill.
 */
import { el, qs } from '../utils/dom.js';
import { GARMENTS, COLORS } from '../data/garments.js';
import { setDesign } from '../stores/design.js';

/**
 * Render the mockup preview for the active view (front or back).
 * @param {string} containerSelector
 * @param {Object} design - Current design state from design store
 */
export function renderMockupPreview(containerSelector, design) {
  const container = qs(containerSelector);
  if (!container) return;

  container.innerHTML = '';

  const garment = GARMENTS[design.garmentType] || GARMENTS.tshirt;
  const colorObj = COLORS.find(c => c.value === design.color) || COLORS[0];
  const view = design.activeView || 'front';
  const printArea = view === 'back' ? garment.backPrintArea : garment.printArea;
  const sideData = design[view] || design.front;
  const pos = sideData.position || { x: 50, y: 45, scale: 1.0 };
  const imageUrl = sideData.imageDataUrl;

  // Garment body with color
  const svgFn = view === 'back' ? garmentBackSvg : garmentFrontSvg;
  const garmentEl = el('div', { class: 'mockup__garment' },
    el('div', {
      class: 'mockup__garment-body',
      html: svgFn(design.garmentType, colorObj.hex),
    }),
  );

  // Printable area overlay
  const printAreaEl = el('div', {
    class: 'mockup__printable-area',
    style: `top:${printArea.top}%;left:${printArea.left}%;width:${printArea.width}%;height:${printArea.height}%`,
  });

  // User image inside printable area
  if (imageUrl) {
    const offsetX = pos.x - 50;
    const offsetY = pos.y - 45;
    const userImg = el('img', {
      src: imageUrl,
      alt: `Your design (${view})`,
      class: 'mockup__user-image',
      style: `transform: translate(${offsetX}%, ${offsetY}%) scale(${pos.scale})`,
    });
    printAreaEl.appendChild(userImg);
  } else {
    printAreaEl.appendChild(
      el('div', { class: 'mockup__placeholder' }, `Upload an image for the ${view}`)
    );
  }

  // Text overlay inside printable area
  const textData = sideData.text;
  if (textData && textData.content) {
    const textEl = el('div', {
      class: 'mockup__text-overlay',
      style: `left:${textData.x ?? 50}%;top:${textData.y ?? 85}%;font-family:${textData.fontFamily || 'system-ui, sans-serif'};font-size:${textData.fontSize || 24}px;color:${textData.color || '#FFFFFF'}`,
    }, textData.content);

    // Drag-to-position
    makeDraggable(textEl, printAreaEl, textData, design.activeView);
    printAreaEl.appendChild(textEl);
  }

  garmentEl.appendChild(printAreaEl);

  const viewLabel = el('span', { class: 'mockup__view-label' }, view === 'back' ? 'Back View' : 'Front View');
  const disclaimer = el('p', { class: 'mockup__disclaimer' }, 'Preview is approximate. Final print may vary slightly.');

  const wrapper = el('div', { class: 'mockup' }, viewLabel, garmentEl, disclaimer);
  container.appendChild(wrapper);
}

/**
 * Update just the user image position/scale without full re-render.
 */
export function updateMockupPosition(containerSelector, position) {
  const container = qs(containerSelector);
  if (!container) return;

  const img = container.querySelector('.mockup__user-image');
  if (!img) return;

  const offsetX = position.x - 50;
  const offsetY = position.y - 45;
  img.style.transform = `translate(${offsetX}%, ${offsetY}%) scale(${position.scale})`;
}

/**
 * Make a text overlay element draggable within its printable area parent.
 * Persists position to the design store on drag end.
 */
function makeDraggable(textEl, printAreaEl, textData, activeView) {
  let dragging = false;
  let startX, startY, startLeft, startTop;

  textEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dragging = true;
    textEl.setPointerCapture(e.pointerId);

    const rect = printAreaEl.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    startLeft = (textData.x ?? 50) / 100 * rect.width;
    startTop = (textData.y ?? 85) / 100 * rect.height;
    textEl.style.cursor = 'grabbing';
  });

  textEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;

    const rect = printAreaEl.getBoundingClientRect();
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const newLeft = Math.max(0, Math.min(rect.width, startLeft + dx));
    const newTop = Math.max(0, Math.min(rect.height, startTop + dy));

    const pctX = (newLeft / rect.width) * 100;
    const pctY = (newTop / rect.height) * 100;

    textEl.style.left = `${pctX}%`;
    textEl.style.top = `${pctY}%`;
  });

  textEl.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    textEl.style.cursor = '';

    const rect = printAreaEl.getBoundingClientRect();
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const newLeft = Math.max(0, Math.min(rect.width, startLeft + dx));
    const newTop = Math.max(0, Math.min(rect.height, startTop + dy));

    const pctX = Math.round((newLeft / rect.width) * 100);
    const pctY = Math.round((newTop / rect.height) * 100);

    // Persist to design store
    textData.x = pctX;
    textData.y = pctY;
    setDesign({ [activeView]: { text: { ...textData } } });
  });
}

// ============================================
// Front-view garment SVGs
// ============================================
function garmentFrontSvg(type, fillColor) {
  const fill = fillColor || '#222222';

  switch (type) {
    case 'hoodie':
      return `<svg class="mockup__garment-svg" viewBox="0 0 300 350" xmlns="http://www.w3.org/2000/svg">
        <path class="mockup__garment-fill" d="M90 50 L40 90 L10 75 L25 160 L65 140 L65 310 L235 310 L235 140 L275 160 L290 75 L260 90 L210 50 Q150 90 90 50 Z" fill="${fill}"/>
        <path d="M90 50 Q150 90 210 50" fill="none" stroke="${adj(fill, -20)}" stroke-width="2"/>
        <path d="M130 50 Q150 130 170 50" fill="none" stroke="${adj(fill, -15)}" stroke-width="1.5"/>
        <ellipse cx="150" cy="38" rx="35" ry="18" fill="${adj(fill, 10)}" stroke="${adj(fill, -20)}" stroke-width="1.5"/>
      </svg>`;

    case 'sweatshirt':
      return `<svg class="mockup__garment-svg" viewBox="0 0 300 350" xmlns="http://www.w3.org/2000/svg">
        <path class="mockup__garment-fill" d="M90 50 L50 85 L15 70 L30 150 L70 135 L70 310 L230 310 L230 135 L270 150 L285 70 L250 85 L210 50 Q150 80 90 50 Z" fill="${fill}"/>
        <path d="M90 50 Q150 80 210 50" fill="none" stroke="${adj(fill, -20)}" stroke-width="2"/>
      </svg>`;

    default: // tshirt
      return `<svg class="mockup__garment-svg" viewBox="0 0 300 350" xmlns="http://www.w3.org/2000/svg">
        <path class="mockup__garment-fill" d="M90 50 L55 75 L10 60 L35 130 L75 110 L75 310 L225 310 L225 110 L265 130 L290 60 L245 75 L210 50 Q150 80 90 50 Z" fill="${fill}"/>
        <path d="M90 50 Q150 80 210 50" fill="none" stroke="${adj(fill, -20)}" stroke-width="2" stroke-dasharray="4,3"/>
      </svg>`;
  }
}

// ============================================
// Back-view garment SVGs (simpler silhouettes)
// ============================================
function garmentBackSvg(type, fillColor) {
  const fill = fillColor || '#222222';

  switch (type) {
    case 'hoodie':
      return `<svg class="mockup__garment-svg" viewBox="0 0 300 350" xmlns="http://www.w3.org/2000/svg">
        <path class="mockup__garment-fill" d="M90 50 L40 90 L10 75 L25 160 L65 140 L65 310 L235 310 L235 140 L275 160 L290 75 L260 90 L210 50 Q150 70 90 50 Z" fill="${fill}"/>
        <path d="M90 50 Q150 70 210 50" fill="none" stroke="${adj(fill, -20)}" stroke-width="2"/>
        <ellipse cx="150" cy="38" rx="35" ry="18" fill="${adj(fill, 10)}" stroke="${adj(fill, -20)}" stroke-width="1.5"/>
        <line x1="150" y1="50" x2="150" y2="310" stroke="${adj(fill, -8)}" stroke-width="1" stroke-dasharray="6,4" opacity="0.4"/>
      </svg>`;

    case 'sweatshirt':
      return `<svg class="mockup__garment-svg" viewBox="0 0 300 350" xmlns="http://www.w3.org/2000/svg">
        <path class="mockup__garment-fill" d="M90 50 L50 85 L15 70 L30 150 L70 135 L70 310 L230 310 L230 135 L270 150 L285 70 L250 85 L210 50 Q150 70 90 50 Z" fill="${fill}"/>
        <path d="M90 50 Q150 70 210 50" fill="none" stroke="${adj(fill, -20)}" stroke-width="2"/>
        <line x1="150" y1="50" x2="150" y2="310" stroke="${adj(fill, -8)}" stroke-width="1" stroke-dasharray="6,4" opacity="0.4"/>
      </svg>`;

    default: // tshirt
      return `<svg class="mockup__garment-svg" viewBox="0 0 300 350" xmlns="http://www.w3.org/2000/svg">
        <path class="mockup__garment-fill" d="M90 50 L55 75 L10 60 L35 130 L75 110 L75 310 L225 310 L225 110 L265 130 L290 60 L245 75 L210 50 Q150 70 90 50 Z" fill="${fill}"/>
        <path d="M90 50 Q150 70 210 50" fill="none" stroke="${adj(fill, -20)}" stroke-width="2"/>
        <line x1="150" y1="50" x2="150" y2="310" stroke="${adj(fill, -8)}" stroke-width="1" stroke-dasharray="6,4" opacity="0.4"/>
      </svg>`;
  }
}

/**
 * Brightness adjustment for generating stroke colors from fill.
 */
function adj(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xFF) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xFF) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
