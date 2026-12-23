import { useState } from "react";

import { localDate } from "../../domain/menus/dates.js";
import { useOnce } from "../../ui/useOnce.js";

const LEFT = ["todo", "inCart"];

/**
 * Saves a checkout, closes the list when nothing is left to buy (C7), and
 * undoes both on demand (UX-02).
 * @param {{shopping: object, listId: string, storeId: string|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} options
 * @returns {{saved: {record: object, closed: boolean}|null,
 *   save: (content: object) => Promise<{record: object, closed: boolean}|null>,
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
      const items = await shopping.items.ofList(listId);
      const closed = !items.some(({ status }) => LEFT.includes(status));
      if (closed) {
        await shopping.lists.close(listId);
      }
      done = { record, closed };
    });
    setSaved(kept ? done : null);
    return kept ? done : null;
  });

  const undo = async () => {
    const kept = await run(async () => {
      await shopping.checkouts.remove(saved.record.id);
      if (saved.closed) {
        await shopping.lists.reopen(listId);
      }
    });
    if (kept) {
      setSaved(null);
    }
    return kept;
  };

  return { saved, save, undo };
}
