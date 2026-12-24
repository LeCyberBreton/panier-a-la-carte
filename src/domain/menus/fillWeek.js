import { generateWeek } from "./generate.js";
import { countChanged } from "./generated.js";
import { mergeSlots, plannedSlots } from "./plannedMeals.js";

/**
 * Fills a week (MEN-20), its meals not planned left as saved (MEN-32).
 * @param {object} week The week, as saved.
 * @param {{planned: string[], context: object, onlyEmpty?: boolean,
 *   another?: boolean}} options The meals planned, what the generation needs,
 *   whether what is chosen stays, and whether to give another week.
 * @returns {{previous: {slots: object[], seed: number}, slots: object[],
 *   seed: number, changed: number}} The slots and the seed before and after,
 *   and how many meals changed.
 */
export function fillWeek(week, { planned, context, onlyEmpty, another }) {
  const previous = { slots: week.slots, seed: week.seed ?? 0 };
  const seed = previous.seed + (another ? 1 : 0);
  const shown = plannedSlots(week.slots, planned);
  const filled = generateWeek({
    week: { ...week, slots: shown, seed },
    onlyEmpty,
    ...context,
  });
  const slots = mergeSlots(week.slots, shown, filled);
  return { previous, slots, seed, changed: countChanged(shown, filled) };
}
