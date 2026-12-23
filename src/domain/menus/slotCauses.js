import { countUses, repetitionKey } from "./generate.js";
import { slotLimits } from "./limits.js";
import { slotBlocks } from "./slotBlocks.js";

const detailOf = (reason) =>
  reason.allergen ??
  reason.diet ??
  reason.ingredientId ??
  reason.subgroup ??
  null;
const keyOf = (reason) =>
  [reason.code, reason.personId, detailOf(reason)].join("|");

// Counts each recipe once for each of its reasons.
function tally(counts, reasons) {
  const keys = new Set();
  for (const reason of reasons) {
    const key = keyOf(reason);
    if (!keys.has(key)) {
      keys.add(key);
      const found = counts.get(key) ?? {
        code: reason.code,
        personId: reason.personId,
        detail: detailOf(reason),
        count: 0,
      };
      counts.set(key, { ...found, count: found.count + 1 });
    }
  }
}

/**
 * Why no recipe fits a slot (MEN-25): for the active recipes of its meal,
 * how many each reason keeps away, the most first. A recipe already at its
 * weekly repetitions counts as "repeated".
 * @param {object} week The week.
 * @param {number} index The place of the slot among the 28.
 * @param {object} context recipes, byId, people, dayLimits.
 * @returns {{code: string, personId?: string, detail: string|null,
 *   count: number}[]} The causes.
 */
export function slotCauses(week, index, context) {
  const slot = week.slots[index];
  const limits = slotLimits(context.dayLimits, week, slot);
  const uses = countUses(week.slots.filter((_slot, place) => place !== index));
  const max = ["lunch", "dinner"].includes(slot.meal) ? 1 : 4;
  const counts = new Map();
  context.recipes
    .filter((recipe) => recipe.meals.includes(slot.meal))
    .filter((recipe) => recipe.state !== "suspended")
    .forEach((recipe) => {
      const reasons = slotBlocks(recipe, slot, { ...context, limits });
      const used = uses.get(repetitionKey(slot.meal, recipe.id)) ?? 0;
      const repeated = reasons.length === 0 && used >= max;
      tally(counts, repeated ? [{ code: "repeated" }] : reasons);
    });
  return [...counts.values()].sort(
    (a, b) => b.count - a.count || a.code.localeCompare(b.code),
  );
}
