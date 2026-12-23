import { gramsOf } from "../verdict/grams.js";

// The guidelines a recipe can bring for the week, in the order they are named.
export const ADVICE = [
  "vegetables",
  "legumes",
  "wholegrain",
  "fish",
  "oilyFish",
  "dairy",
  "nuts",
];

// Whole portions: a sum of decimals is kept from falling just short.
const whole = (amount) => Math.floor(amount + 1e-9);

/**
 * What a serving of a recipe brings toward the weekly guidelines for adults
 * (R11): whole portions, or grams of meat. A line whose ingredient is
 * unknown, has no food group or cannot be weighed counts for nothing.
 * @param {{servings: number, lines: object[]}} recipe A recipe.
 * @param {Map<string, object>} byId The ingredients, by identifier.
 * @param {{groups: object}} nutrition The food groups of the catalogue.
 * @returns {Record<string, number>} Portions, or grams, by guideline.
 */
export function recipeBrings(recipe, byId, nutrition) {
  const totals = {};
  for (const line of recipe.lines) {
    const entry = byId.get(line.ingredientId);
    const group = entry && nutrition.groups[entry.foodGroup];
    const grams = group ? gramsOf(entry, line.quantity ?? 0) : null;
    if (grams === null) {
      continue;
    }
    for (const id of group.counts) {
      const amount = grams / recipe.servings / (group.portionG ?? 1);
      totals[id] = (totals[id] ?? 0) + amount;
    }
  }
  return Object.fromEntries(
    Object.entries(totals).map(([id, amount]) => [id, whole(amount)]),
  );
}

/**
 * The guidelines to look for in other recipes of the week: fish, one of
 * them oily, when the recipe has none; oily fish when its fish is lean.
 * @param {Record<string, number>} brings What a serving brings.
 * @returns {string[]} Guidelines, in the order of ADVICE.
 */
export function missingGuidelines(brings) {
  const has = (id) => (brings[id] ?? 0) >= 1;
  return ADVICE.filter(
    (id) => !has(id) && !(id === "oilyFish" && !has("fish")),
  );
}

// The candidate that brings the most of what is left, then by title.
function best(pool, left) {
  const counted = pool.map((c) => ({
    ...c,
    brings: c.brings.filter((id) => left.has(id)),
  }));
  counted.sort(
    (a, b) =>
      b.brings.length - a.brings.length ||
      a.recipe.title.localeCompare(b.recipe.title),
  );
  return counted[0]?.brings.length ? counted[0] : null;
}

/**
 * Other recipes to eat in the same week, chosen one by one so that together
 * they bring what a recipe misses, oily fish first when it has no fish;
 * suspended ones are left out.
 * @param {object} recipe The recipe.
 * @param {object[]} recipes The recipes to choose from.
 * @param {Map<string, object>} byId The ingredients, by identifier.
 * @param {{groups: object}} nutrition The food groups of the catalogue.
 * @param {number} [count] How many to return at most.
 * @returns {{recipe: object, brings: string[]}[]} Each with what it adds.
 */
export function companions(recipe, recipes, byId, nutrition, count = 3) {
  const missing = missingGuidelines(recipeBrings(recipe, byId, nutrition));
  // Fish asked for: an oily one first.
  const left = new Set(
    missing.includes("fish") ? [...missing, "oilyFish"] : missing,
  );
  let pool = recipes
    .filter((other) => other.id !== recipe.id && other.state !== "suspended")
    .map((other) => {
      const brings = recipeBrings(other, byId, nutrition);
      return { recipe: other, brings: ADVICE.filter((id) => brings[id] >= 1) };
    });
  const chosen = [];
  for (let found = best(pool, left); found && chosen.length < count;) {
    chosen.push(found);
    found.brings.forEach((id) => left.delete(id));
    pool = pool.filter((c) => c.recipe.id !== found.recipe.id);
    found = best(pool, left);
  }
  return chosen;
}
