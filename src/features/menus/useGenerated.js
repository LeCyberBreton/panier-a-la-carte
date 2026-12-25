import { useState } from "react";

import { sameSlots } from "../../domain/menus/generated.js";
import { removeMeals } from "../../domain/menus/removeMeals.js";

// Deletes meals from the week as it is saved, and tells what it did like a
// generation, so that it is undone the same way.
async function removal({ planning, weeks, places }) {
  let done = null;
  const kept = await planning.run(() =>
    weeks.fillSlots(planning.value.week.id, ({ slots: before, seed = 0 }) => {
      const slots = removeMeals(before, places);
      const previous = { slots: before, seed };
      done = { previous, slots, changed: places.length, removed: true };
      return { slots };
    }),
  );
  return kept ? done : null;
}

/**
 * What the last generation, or deletion of several meals, did, while it is still the week as it stands: a
 * later change leaves nothing to undo (ERG-03, UX-02).
 * @param {object} planning The planning of the week.
 * @param {object} weeks The repository of the weeks.
 * @returns {{current: object|null, undo: () => Promise<void>,
 *   generate: (options: object) => Promise<void>,
 *   remove: (places: number[]) => Promise<void>}} The last change, the way
 *   back, the way to generate, and the way to delete meals.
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
    remove: async (places) =>
      setLast(await removal({ planning, weeks, places })),
  };
}
