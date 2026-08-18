/**
 * Returns a debounced version of the given function.
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in ms (default 300)
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
