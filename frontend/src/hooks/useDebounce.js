import { useEffect, useState } from 'react';

/**
 * Debounces a rapidly changing value (such as search input).
 * @template T
 * @param {T} value
 * @param {number} [delay=250]
 * @returns {T}
 */
export function useDebounce(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
