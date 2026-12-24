import { useState } from "react";

/**
 * Records what is bought, each change at once (CRS-34), and keeps the last one
 * so that it can be undone (CRS-31).
 * @param {{setPurchase: Function}} items The item repository.
 * @param {(change: () => Promise<unknown>) => Promise<boolean>} run Changes
 *   the data and tells whether the change was kept.
 * @param {(item: object) => Promise<unknown>} [noteTick] Notes when an item was
 *   taken, to learn the path in the store (CRS-26).
 * @returns {{last: {item: object, status: string, productId?: string}|null,
 *   mark: (item: object, status: string, replacement?: string,
 *   productId?: string) => Promise<boolean>,
 *   undo: () => Promise<void>}} The last change and its actions.
 */
export function usePurchase(items, run, noteTick) {
  const [last, setLast] = useState(null);

  const mark = async (item, status, replacement = null, productId) => {
    const purchase = { status, replacement };
    const kept = await run(() => items.setPurchase(item.id, purchase));
    if (kept) {
      if (status === "taken") {
        // Only the learning would miss it: shopping goes on.
        noteTick?.(item).catch(() => {});
      }
      setLast({ item, status, productId });
    }
    return kept;
  };
  const undo = async () => {
    const { item } = last;
    // The item as it was before the change holds its former purchase.
    if (await run(() => items.setPurchase(item.id, item))) {
      setLast(null);
    }
  };

  return { last, mark, undo };
}
