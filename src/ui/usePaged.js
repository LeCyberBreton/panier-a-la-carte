import { useState } from "react";

/** How many items of a long list are shown at first (LIS-01, LIS-02). */
export const PAGE_SIZE = 20;

/**
 * Shows the first items of a long list, and the next ones on request: what is
 * further down is level 2. A search narrows the list first, so nothing found
 * is out of reach.
 * @param {unknown[]} items The whole list.
 * @param {number} [size] How many items come at a time.
 * @returns {{shown: unknown[], rest: number, more: () => void}} The items to
 *   show, how many are left, and how to show the next ones.
 */
export function usePaged(items, size = PAGE_SIZE) {
  const [count, setCount] = useState(size);
  return {
    shown: items.slice(0, count),
    rest: Math.max(0, items.length - count),
    more: () => setCount((current) => current + size),
  };
}
