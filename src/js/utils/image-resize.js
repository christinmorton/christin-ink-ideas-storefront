/**
 * Client-side image resize utility.
 * Compresses uploaded images to fit within localStorage limits.
 */

/**
 * Resize an image data URL to fit within maxDim on its longest side.
 * Returns a JPEG data URL at the given quality.
 * @param {string} dataUrl - Original image data URL
 * @param {number} maxDim - Max width or height in pixels (default 2000)
 * @param {number} quality - JPEG quality 0–1 (default 0.85)
 * @returns {Promise<{ dataUrl: string, width: number, height: number }>}
 */
export function resizeImage(dataUrl, maxDim = 1500, quality = 0.80) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;

      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      const resizedUrl = canvas.toDataURL('image/jpeg', quality);
      resolve({ dataUrl: resizedUrl, width, height });
    };
    img.onerror = () => reject(new Error('Failed to load image for resizing'));
    img.src = dataUrl;
  });
}
