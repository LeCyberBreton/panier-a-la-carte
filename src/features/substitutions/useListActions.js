import { useState } from "react";

import { useOnce } from "../../ui/useOnce.js";

/**
 * What the list of replacements of an ingredient can do: add one, delete one
 * and undo the deletion (UX-02).
 * @param {object} repository The personal substitutions.
 * @param {Function} run Runs a change and tells whether it was kept.
 */
export function useListActions(repository, run) {
  const [adding, setAdding] = useState(false);
  const [removed, setRemoved] = useState(null);
  const create = useOnce((fields) => run(() => repository.create(fields)));
  return {
    adding,
    removed,
    startAdding: () => setAdding(true),
    stopAdding: () => setAdding(false),
    save: async (fields) => {
      if (await create(fields)) {
        setAdding(false);
      }
    },
    remove: async (substitution) => {
      if (await run(() => repository.remove(substitution.customId))) {
        setRemoved(substitution);
      }
    },
    undo: async () => {
      if (await run(() => repository.restore(removed.customId))) {
        setRemoved(null);
      }
    },
  };
}
