import { useState } from "react";

import { localDate } from "../../domain/menus/dates.js";
import { useOnce } from "../../ui/useOnce.js";

/**
 * Saves a checkout, and undoes it on demand (UX-02).
 * @param {{shopping: object, listId: string, storeId: string|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} options
 * @returns {{saved: {record: object}|null,
 *   save: (content: object) => Promise<{record: object}|null>,
 *   undo: () => Promise<boolean>}}
 */
export function useCheckout({ shopping, listId, storeId, run }) {
  const [saved, setSaved] = useState(null);

  const save = useOnce(async (content) => {
    let done = null;
    const kept = await run(async () => {
      const record = await shopping.checkouts.add({
        ...content,
        listId,
        storeId,
        date: localDate(),
      });
      done = { record };
    });
    setSaved(kept ? done : null);
    return kept ? done : null;
  });

  const undo = async () => {
    const kept = await run(() => shopping.checkouts.remove(saved.record.id));
    if (kept) {
      setSaved(null);
    }
    return kept;
  };

  return { saved, save, undo };
}
