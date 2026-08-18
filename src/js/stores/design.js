/**
 * Design Store — custom image design state persistence via localStorage
 * Supports front/back placement, image processing originals (sessionStorage),
 * and per-side position/image data.
 */

const DESIGN_KEY = 'christin_ink_design';
const CUSTOM_IMAGES_KEY = 'christin_ink_custom_images';
const ORIGINALS_KEY = 'christin_ink_originals'; // sessionStorage
const listeners = new Set();

const SIDE_DEFAULTS = {
  imageDataUrl: null,
  imageName: null,
  position: { x: 50, y: 45, scale: 1.0 },
  text: null, // null or { content, fontFamily, fontSize, color, x: 50, y: 85 } (x/y as % of printable area)
};

const DEFAULTS = {
  placement: 'front',       // 'front' | 'back' | 'both'
  activeView: 'front',      // which tab is showing in mockup

  front: { ...SIDE_DEFAULTS },
  back: { ...SIDE_DEFAULTS, usesFrontImage: true },

  garmentType: 'tshirt',
  size: null,
  color: null,
};

export function getDesign() {
  try {
    const raw = localStorage.getItem(DESIGN_KEY);
    if (!raw) return deepClone(DEFAULTS);
    const stored = JSON.parse(raw);

    // Migrate from old flat schema (imageDataUrl at root)
    if (stored.imageDataUrl && !stored.front) {
      return migrateV1(stored);
    }

    const design = deepMerge(deepClone(DEFAULTS), stored);

    // Resolve back image from front when usesFrontImage is true
    if (design.back.usesFrontImage && design.front.imageDataUrl) {
      design.back.imageDataUrl = design.front.imageDataUrl;
    }

    return design;
  } catch { return deepClone(DEFAULTS); }
}

export function setDesign(partial) {
  const current = getDesign();
  const next = { ...current };

  // Deep-merge front/back sub-objects
  if (partial.front) {
    next.front = { ...current.front, ...partial.front };
    if (partial.front.position) {
      next.front.position = { ...current.front.position, ...partial.front.position };
    }
  }
  if (partial.back) {
    next.back = { ...current.back, ...partial.back };
    if (partial.back.position) {
      next.back.position = { ...current.back.position, ...partial.back.position };
    }
  }

  // Merge top-level scalars
  for (const key of ['placement', 'activeView', 'garmentType', 'size', 'color']) {
    if (key in partial) next[key] = partial[key];
  }

  // Don't store resolved back image when usesFrontImage is true
  const toStore = deepClone(next);
  if (toStore.back.usesFrontImage) {
    toStore.back.imageDataUrl = null;
  }

  try {
    localStorage.setItem(DESIGN_KEY, JSON.stringify(toStore));
  } catch {
    // QuotaExceededError — graceful degradation
    console.warn('Design store: localStorage quota exceeded');
  }
  notify();
}

export function clearDesign() {
  localStorage.removeItem(DESIGN_KEY);
  clearOriginals();
  notify();
}

export function isDesignComplete() {
  const d = getDesign();
  const hasGarment = !!(d.garmentType && d.size && d.color);

  if (d.placement === 'front') return hasGarment && !!d.front.imageDataUrl;
  if (d.placement === 'back') return hasGarment && !!getBackImage(d);
  if (d.placement === 'both') return hasGarment && !!d.front.imageDataUrl && !!getBackImage(d);
  return false;
}

/**
 * Get the effective back image (resolved from front if usesFrontImage).
 */
function getBackImage(design) {
  if (design.back.usesFrontImage) return design.front.imageDataUrl;
  return design.back.imageDataUrl;
}

export function onDesignChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ============================================
// Original image storage (sessionStorage for undo)
// ============================================

export function setOriginal(side, dataUrl) {
  try {
    const map = JSON.parse(sessionStorage.getItem(ORIGINALS_KEY) || '{}');
    map[side] = dataUrl;
    sessionStorage.setItem(ORIGINALS_KEY, JSON.stringify(map));
  } catch { /* session storage full */ }
}

export function getOriginal(side) {
  try {
    const map = JSON.parse(sessionStorage.getItem(ORIGINALS_KEY) || '{}');
    return map[side] || null;
  } catch { return null; }
}

function clearOriginals() {
  sessionStorage.removeItem(ORIGINALS_KEY);
}

// ============================================
// Custom images for cart display
// ============================================

export function setCustomImage(cartItemId, dataUrl) {
  try {
    const map = JSON.parse(localStorage.getItem(CUSTOM_IMAGES_KEY) || '{}');
    map[cartItemId] = dataUrl;
    localStorage.setItem(CUSTOM_IMAGES_KEY, JSON.stringify(map));
  } catch { /* storage full */ }
}

export function getCustomImage(cartItemId) {
  try {
    const map = JSON.parse(localStorage.getItem(CUSTOM_IMAGES_KEY) || '{}');
    return map[cartItemId] || null;
  } catch { return null; }
}

// ============================================
// Internal helpers
// ============================================

function notify() {
  listeners.forEach(fn => fn(getDesign()));
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])
        && target[key] && typeof target[key] === 'object') {
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

/**
 * Migrate from v1 flat schema to v2 front/back schema.
 */
function migrateV1(old) {
  const design = deepClone(DEFAULTS);
  design.front.imageDataUrl = old.imageDataUrl || null;
  design.front.imageName = old.imageName || null;
  if (old.position) design.front.position = { ...SIDE_DEFAULTS.position, ...old.position };
  design.garmentType = old.garmentType || 'tshirt';
  design.size = old.size || null;
  design.color = old.color || null;
  // Persist migrated data
  try { localStorage.setItem(DESIGN_KEY, JSON.stringify(design)); } catch {}
  return design;
}
