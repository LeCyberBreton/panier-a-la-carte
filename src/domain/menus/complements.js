import { recipeBrings } from "../recipes/nutrition.js";
import { proposeCourses } from "./courses.js";
import { portionOf, suitsGuests } from "./extraPortions.js";
import { servedRecipeId } from "./leftovers.js";

// What goes with a dish: the cheese and the dessert of the lunches and
// dinners (MEN-34), then the complements of the balance (M2, R11), each with
// the guideline it brings and the food groups that make it.
export const COMPLEMENTS = {
  cheese: null,
  dessert: null,
  fruit: { brings: "fruitVegetables", groups: ["fruit"] },
  dairy: { brings: "dairy", groups: ["yoghurt", "milk"] },
  nuts: { brings: "nuts", groups: ["nuts"] },
};
// The meals of each complement, in the order they are tried. The lunches and
// dinners already have their dessert.
const ORDER = {
  fruit: ["snack", "breakfast"],
  dairy: ["breakfast", "snack"],
  nuts: ["snack", "breakfast"],
};

const eaten = (slot) => slot.state !== "noMeal" && !slot.freeText;

// What the week already brings, for an adult: recipes, and the complements
// that stay ticked.
function weekTotals(slots, context) {
  const totals = {};
  const add = (id, amount) => (totals[id] = (totals[id] ?? 0) + amount);
  slots.forEach((slot, index) => {
    const recipe = context.byRecipe.get(servedRecipeId(slots, index));
    if (recipe && eaten(slot)) {
      const brings = recipeBrings(recipe, context.byId, context.nutrition);
      Object.entries(brings).forEach(([id, amount]) => add(id, amount));
    }
    for (const extra of eaten(slot) ? (slot.extras ?? []) : []) {
      const { foodGroup } = context.byId.get(extra.ingredientId) ?? {};
      const counts = context.nutrition.groups[foodGroup]?.counts ?? [];
      if (!extra.off) {
        counts.forEach((id) => add(id, 1));
      }
    }
  });
  return totals;
}

// The foods of a complement that suit all the guests of a slot.
const choices = (kind, slot, context) =>
  context.entries.filter(
    (entry) =>
      COMPLEMENTS[kind].groups.includes(entry.foodGroup) &&
      suitsGuests(entry, slot, context),
  );

// The slots that can take a complement, meal after meal, day after day.
const places = (kind, slots, open) =>
  ORDER[kind].flatMap((meal) =>
    slots
      .map((slot, index) => ({ slot, index }))
      .filter(({ slot, index }) => slot.meal === meal && open(index))
      .map(({ index }) => index),
  );

function addKind(kind, slots, missing, context) {
  let left = missing;
  let last = null;
  for (const index of places(kind, slots, context.open)) {
    const found = left > 0 ? choices(kind, slots[index], context) : [];
    const other = found.filter((entry) => entry.id !== last);
    const pool = other.length > 0 ? other : found;
    if (pool.length > 0) {
      const entry = pool[Math.floor(context.random() * pool.length)];
      const quantity = portionOf(entry, context.nutrition);
      const extras = [...(slots[index].extras ?? [])];
      extras.push({ kind, ingredientId: entry.id, quantity, off: false });
      slots[index] = { ...slots[index], extras };
      last = entry.id;
      left -= 1;
    }
  }
}

/**
 * Proposes what goes with the dishes of a week: a cheese and a dessert at
 * lunch and dinner (MEN-34), then complements of the balance at breakfast and
 * at snack time (M2, R11): fruit, a dairy product, nuts, as many portions as the week still lacks
 * for an adult, one of each kind a meal at most, each suited to every
 * guest. They can be unticked.
 * @param {object[]} slots The 28 slots, filled.
 * @param {object} context byId, nutrition, people, byRecipe, random,
 *   cheese (MEN-35, MEN-36), and open: whether a slot can take complements.
 * @returns {object[]} The slots, with their complements.
 */
export function proposeComplements(slots, context) {
  const cleared = slots.map((slot, index) =>
    context.open(index) ? { ...slot, extras: [] } : slot,
  );
  const result = proposeCourses(cleared, context);
  const open = (index) =>
    context.open(index) &&
    eaten(result[index]) &&
    servedRecipeId(result, index) !== null;
  const entries = [...context.byId.values()]
    .filter((entry) => entry.origin === "catalogue")
    .sort((a, b) => a.id.localeCompare(b.id));
  const full = { ...context, open, entries };
  const totals = weekTotals(result, full);
  for (const kind of Object.keys(ORDER)) {
    const guideline = context.nutrition.guidelines.find(
      (g) => g.id === COMPLEMENTS[kind].brings,
    );
    const missing = (guideline?.min ?? 0) - (totals[guideline?.id] ?? 0);
    addKind(kind, result, missing, full);
  }
  return result;
}
