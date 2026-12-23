import { useState } from "react";

/**
 * Removes records and keeps the last one, so that it can be put back (UX-02).
 * @param {{remove: Function, restore: Function}} repository The store.
 * @param {(change: () => Promise<unknown>) => Promise<boolean>} run Changes
 *   the data and tells whether the change was kept.
 * @returns {{removed: object|null, remove: (record: object) => Promise<void>,
 *   undo: () => Promise<void>}} The last removal and its actions.
 */
export function useRemoval(repository, run) {
  const [removed, setRemoved] = useState(null);

  const remove = async (record) => {
    if (await run(() => repository.remove(record.id))) {
      setRemoved(record);
    }
  };
  const undo = async () => {
    if (await run(() => repository.restore(removed.id))) {
      setRemoved(null);
    }
  };

  return { removed, remove, undo };
}
