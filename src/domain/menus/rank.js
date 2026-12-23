import { saturatedFatOf } from "../fat/saturatedFat.js";
import { recipeBrings } from "../recipes/nutrition.js";

// Guidelines of the week that recipes bring, with the weight of a lack:
// fish and legumes are rare, so a recipe that brings them counts more.
const WANTED = { vegetables: 0.5, wholegrain: 1, legumes: 2, fish: 2 };
WANTED.oilyFish = 2;
// Foods that spoil: sharing them between recipes leaves less to throw away.
const PERISHABLE = ["vegetables", "fruit", "milk", "yoghurt", "cheese"];
// A recipe within this much of the best one can be drawn.
export const TOLERANCE = 1;

const counted = (recipe) => recipe.lines.filter((line) => !line.optional);
const ids = (recipe) => new Set(counted(recipe).map((l) => l.ingredientId));

/**
 * What the recipes already in a week bring: guidelines, main ingredients,
 * recipes and perishable foods, to rank the next choice (2.2, step 2).
 * @param {object[]} chosen The recipes of the other slots, with their meal.
 * @param {object} context byId, nutrition, brings (a cache by recipe).
 * @returns {object} totals, mains, recipes, foods.
 */
export function weekState(chosen, context) {
  const totals = {};
  const mains = new Map();
  const recipes = new Map();
  const foods = new Set();
  for (const { recipe, meal } of chosen) {
    for (const [id, amount] of Object.entries(bringsOf(recipe, context))) {
      totals[id] = (totals[id] ?? 0) + amount;
    }
    const key = ["lunch", "dinner"].includes(meal)
      ? recipe.mainIngredientId
      : null;
    if (key) {
      mains.set(key, (mains.get(key) ?? 0) + 1);
    }
    recipes.set(recipe.id, (recipes.get(recipe.id) ?? 0) + 1);
    ids(recipe).forEach((id) => perishable(id, context) && foods.add(id));
  }
  return { totals, mains, recipes, foods };
}

function bringsOf(recipe, { byId, nutrition, brings }) {
  if (!brings.has(recipe.id)) {
    brings.set(recipe.id, recipeBrings(recipe, byId, nutrition));
  }
  return brings.get(recipe.id);
}

const perishable = (id, { byId }) =>
  PERISHABLE.includes(byId.get(id)?.foodGroup);

// R11: a lacking guideline that the recipe brings lowers its rank; a
// maximum of meat that it would pass raises it.
function balance(recipe, state, context) {
  const brings = bringsOf(recipe, context);
  let score = 0;
  for (const { id, min, maxG } of context.nutrition.guidelines) {
    const has = state.totals[id] ?? 0;
    if (min && WANTED[id] && has < min && (brings[id] ?? 0) >= 1) {
      score -= WANTED[id];
    }
    if (maxG && has + (brings[id] ?? 0) > maxG) {
      score += 3;
    }
  }
  return score;
}

// Foods "to avoid" and less saturated fat, for the guests only (FOY-20).
function tastes(recipe, guests, byId) {
  const lines = ids(recipe);
  const avoid = guests.filter((person) =>
    person.dislikes.some(
      (d) => d.level === "avoid" && lines.has(d.ingredientId),
    ),
  ).length;
  if (!guests.some((person) => person.lessSaturatedFat)) {
    return 2 * avoid;
  }
  const portion = counted(recipe)
    .map((line) => ({
      entry: byId.get(line.ingredientId),
      quantity: (line.quantity ?? 0) / recipe.servings,
    }))
    .filter((line) => line.entry);
  return 2 * avoid + saturatedFatOf(portion).grams / 5;
}

/**
 * How far a recipe is from the best choice for a slot: the lower, the
 * better (2.2, step 2). Variety, balance of the week (R11), foods to avoid,
 * saturated fat and budget (FOY-15 to 17) are preferences: they rank and
 * never exclude.
 * @param {object} recipe A recipe that fits the slot.
 * @param {object} slot The slot.
 * @param {object} state What the week already holds (weekState).
 * @param {object} context byId, nutrition, brings, people, budget.
 * @returns {number} The score.
 */
export function recipeScore(recipe, slot, state, context) {
  const main = ["lunch", "dinner"].includes(slot.meal);
  const variety = main
    ? 2 * (state.mains.get(recipe.mainIngredientId) ?? 0)
    : (state.recipes.get(recipe.id) ?? 0);
  const guests = slot.guests
    .map((id) => context.people.get(id))
    .filter(Boolean);
  const budget = context.budget ?? null;
  const cost =
    budget && recipe.cost > budget ? 1.5 * (recipe.cost - budget) : 0;
  const shared = [...ids(recipe)].filter((id) => state.foods.has(id)).length;
  return (
    variety +
    (main ? balance(recipe, state, context) : 0) +
    tastes(recipe, guests, context.byId) +
    cost -
    Math.min(1, shared / 4)
  );
}
