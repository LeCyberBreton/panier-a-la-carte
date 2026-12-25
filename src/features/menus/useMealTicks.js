import { useState } from "react";

import { removableMeals } from "../../domain/menus/removeMeals.js";

/**
 * The meals ticked to be deleted, one by one, by day or all at once. One
 * emptied meanwhile, such as in another tab, is no longer ticked.
 * @param {object[]} slots The slots, as the household plans them.
 * @returns {{all: number[], ticked: number[],
 *   toggle: (places: number[], on: boolean) => void}} The meals that can be
 *   deleted, those ticked, and how to tick or untick some.
 */
export function useMealTicks(slots) {
  const [chosen, setChosen] = useState(() => new Set());
  const all = removableMeals(slots);
  const toggle = (places, on) =>
    setChosen((old) => {
      const next = new Set(old);
      places.forEach((place) => (on ? next.add(place) : next.delete(place)));
      return next;
    });
  return { all, ticked: all.filter((place) => chosen.has(place)), toggle };
}
