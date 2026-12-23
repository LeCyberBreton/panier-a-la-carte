import { recipeBrings } from "../recipes/nutrition.js";
import { recipeLabels } from "../recipes/recipeLabels.js";
import { guestBlocks } from "./guestBlocks.js";
import { servedRecipeId } from "./leftovers.js";

const ALL = ["breakfast", "lunch", "snack", "dinner"];

// The complements of the balance (M2, R11): what each brings, the food
// groups that make it, the meals it goes with, in the order they are tried.
export const COMPLEMENTS = {
  fruit: { brings: "fruitVegetables", groups: { fruit: ALL } },
  dairy: {
    brings: "dairy",
    groups: {
      yoghurt: ALL,
      milk: ["breakfast", "snack"],
      cheese: ["lunch", "dinner"],
    },
  },
  nuts: { brings: "nuts", groups: { nuts: ["breakfast", "snack"] } },
};
const ORDER = {
  fruit: ["lunch", "dinner", "snack", "breakfast"],
  dairy: ["dinner", "breakfast", "lunch", "snack"],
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
      if (!extra.off) {
        add(COMPLEMENTS[extra.kind].brings, 1);
      }
    }
  });
  return totals;
}

// A portion of a complement, as a recipe of one serving, to check guests.
function portion(entry, context) {
  const group = context.nutrition.groups[entry.foodGroup];
  const made = {
    id: `extra:${entry.id}`,
    servings: 1,
    lines: [
      { ingredientId: entry.id, quantity: group.portionG, optional: false },
    ],
  };
  return { ...made, labels: recipeLabels(made, context.byId) };
}

// The foods of a complement that go with a slot and suit all its guests.
function choices(kind, slot, context) {
  const { groups } = COMPLEMENTS[kind];
  return context.entries.filter((entry) => {
    const sized = context.nutrition.groups[entry.foodGroup]?.portionG;
    if (!sized || !groups[entry.foodGroup]?.includes(slot.meal)) {
      return false;
    }
    const made = portion(entry, context);
    return slot.guests
      .map((id) => context.people.get(id))
      .filter(Boolean)
      .every(
        (person) =>
          guestBlocks(made, person, { ...context, labels: made.labels })
            .length === 0,
      );
  });
}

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
      const quantity = portion(entry, context).lines[0].quantity;
      const extras = [...(slots[index].extras ?? [])];
      extras.push({ kind, ingredientId: entry.id, quantity, off: false });
      slots[index] = { ...slots[index], extras };
      last = entry.id;
      left -= 1;
    }
  }
}

/**
 * Proposes complements of the balance to the meals of a week (M2, R11):
 * fruit, a dairy product, nuts, as many portions as the week still lacks
 * for an adult, one of each kind a meal at most, each suited to every
 * guest. They can be unticked.
 * @param {object[]} slots The 28 slots, filled.
 * @param {object} context byId, nutrition, people, byRecipe, random, and
 *   open: whether a slot can take complements.
 * @returns {object[]} The slots, with their complements.
 */
export function proposeComplements(slots, context) {
  const result = slots.map((slot, index) =>
    context.open(index) ? { ...slot, extras: [] } : slot,
  );
  const open = (index) =>
    context.open(index) &&
    eaten(result[index]) &&
    servedRecipeId(result, index) !== null;
  const entries = [...context.byId.values()]
    .filter((entry) => entry.origin === "catalogue")
    .sort((a, b) => a.id.localeCompare(b.id));
  const full = { ...context, open, entries };
  const totals = weekTotals(result, full);
  for (const kind of Object.keys(COMPLEMENTS)) {
    const guideline = context.nutrition.guidelines.find(
      (g) => g.id === COMPLEMENTS[kind].brings,
    );
    const missing = (guideline?.min ?? 0) - (totals[guideline?.id] ?? 0);
    addKind(kind, result, missing, full);
  }
  return result;
}
