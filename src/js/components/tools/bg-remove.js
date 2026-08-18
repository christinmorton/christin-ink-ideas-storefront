/**
 * Background Removal — wraps @imgly/background-removal
 * Runs entirely client-side via WASM + ONNX Runtime.
 * Model (~30MB) is downloaded on first use and cached by the browser.
 */

let removeBackgroundFn = null;

/**
 * Remove the background from an image.
 * @param {string} imageDataUrl - Source image
 * @param {Function} onComplete - Called with transparent PNG data URL
 * @param {Function} onProgress - Called with { progress: 0-1, message: string }
 * @param {Function} onError - Called with error message string
 * @returns {{ cancel: Function }} - Call cancel() to abort
 */
export function removeBackground(imageDataUrl, onComplete, onProgress, onError) {
  let cancelled = false;

  (async () => {
    try {
      // Lazy-load the library
      if (!removeBackgroundFn) {
        onProgress({ progress: 0, message: 'Loading AI model (one-time setup)...' });
        const module = await import('@imgly/background-removal');
        removeBackgroundFn = module.removeBackground || module.default;
      }

      if (cancelled) return;
      onProgress({ progress: 0.1, message: 'Removing background...' });

      // Convert data URL to blob for the library
      const blob = dataUrlToBlob(imageDataUrl);

      const result = await removeBackgroundFn(blob, {
        progress: (key, current, total) => {
          if (cancelled) return;
          const pct = total > 0 ? current / total : 0;
          // Map different progress keys to overall progress
          let overall = 0.1;
          if (key === 'compute:inference') {
            overall = 0.1 + (pct * 0.8);
          } else if (key === 'fetch:model') {
            overall = pct * 0.1;
            onProgress({ progress: overall, message: 'Downloading AI model...' });
            return;
          }
          onProgress({ progress: Math.min(overall, 0.95), message: 'Removing background...' });
        },
      });

      if (cancelled) return;

      // Convert result blob to data URL
      const resultUrl = await blobToDataUrl(result);
      onProgress({ progress: 1, message: 'Done!' });
      onComplete(resultUrl);
    } catch (err) {
      if (cancelled) return;
      console.error('Background removal error:', err);
      onError(err?.message || 'Failed to remove background. Please try again.');
    }
  })();

  return {
    cancel: () => { cancelled = true; },
  };
}

function dataUrlToBlob(dataUrl) {
  const [header, data] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)[1];
  const binary = atob(data);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read result'));
    reader.readAsDataURL(blob);
  });
}
