import { useState } from "react";

import { sameSlots } from "../../domain/menus/generated.js";

/**
 * What the last generation did, while it is still the week as it stands: a
 * later change leaves nothing to undo (ERG-03, UX-02).
 * @param {object} planning The planning of the week.
 * @param {object} weeks The repository of the weeks.
 * @returns {{current: object|null, undo: () => Promise<void>,
 *   generate: (options: object) => Promise<void>}} The last generation, the
 *   way back, and the way to generate.
 */
export function useGenerated(planning, weeks) {
  const [last, setLast] = useState(null);
  const week = planning.value?.week;
  const saved = planning.value?.savedSlots;
  const current = last && saved && sameSlots(saved, last.slots) ? last : null;
  const undo = async () => {
    const { slots, seed } = current.previous;
    if (await planning.run(() => weeks.setSlots(week.id, slots, seed))) {
      setLast(null);
    }
  };
  return {
    current,
    undo,
    generate: async (o) => setLast(await planning.generate(o)),
  };
}
