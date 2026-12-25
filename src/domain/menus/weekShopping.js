import { dependents, servedRecipeId } from "./leftovers.js";

const eaten = (slot) => slot.state !== "noMeal" && !slot.freeText;

/**
 * The portions of a meal: the coefficient of each guest still in the
 * household (REC-30).
 * @param {string[]} guests Who eats.
 * @param {Map<string, object>} people The people of the household.
 * @returns {number} The portions.
 */
export const portions = (guests, people) =>
  guests.reduce((sum, id) => sum + (people.get(id)?.coefficient ?? 0), 0);

function adder(needs) {
  return (ingredientId, unit, quantity, meals) => {
    const key = `${ingredientId}|${unit}`;
    const found = needs.get(key) ?? {
      ingredientId,
      unit,
      quantity: 0,
      meals: [],
    };
    for (const meal of meals) {
      if (
        !found.meals.some((m) => m.date === meal.date && m.meal === meal.meal)
      ) {
        found.meals.push(meal);
      }
    }
    // A quantity not given stays unknown (CRS-08).
    found.quantity =
      found.quantity === null || quantity === null
        ? null
        : found.quantity + quantity;
    needs.set(key, found);
  };
}

// A recipe cooked for its meal and the meals that eat its leftovers.
function addRecipe(add, week, index, context) {
  const slot = week.slots[index];
  const recipe = context.byRecipe.get(slot.recipeId);
  // Cooked with what is at home: what was missing is on a list by hand (DIS).
  if (!recipe || slot.atHand === slot.recipeId) {
    return;
  }
  const eating = [
    slot,
    ...dependents(week.slots, index).map((i) => week.slots[i]),
  ];
  const count = eating.reduce(
    (sum, s) => sum + portions(s.guests, context.people),
    0,
  );
  const meals = eating.map(({ date, meal }) => ({ date, meal }));
  for (const line of recipe.lines.filter((l) => !l.optional)) {
    const entry = context.byId.get(line.ingredientId);
    const unit = line.unit ?? entry?.unit ?? "g";
    const quantity =
      line.quantity === null ? null : (line.quantity * count) / recipe.servings;
    add(line.ingredientId, unit, quantity, meals);
  }
}

/**
 * What a week needs to be bought (CRS-01, CRS-02, CRS-05): each ingredient
 * added up over the meals, in its unit, for the portions of the guests
 * (REC-30), with the meals it is for. A recipe is bought once for its meal
 * and the meals that eat its leftovers; complements are bought for their
 * guests unless unticked. Optional lines are left out. Quantities are not
 * rounded (REC-32). With `from`, the meals of the days before it are left
 * out: they are eaten, or their leftovers cooked.
 * @param {object} week The week.
 * @param {{byRecipe: Map<string, object>, byId: Map<string, object>,
 *   people: Map<string, object>, from?: string|null}} context The recipes, the
 *   ingredients, the people of the household and the first day that counts.
 * @returns {{ingredientId: string, unit: string, quantity: number|null,
 *   meals: {date: string, meal: string}[]}[]} The needs.
 */
export function weekNeeds(week, context) {
  const needs = new Map();
  const add = adder(needs);
  week.slots.forEach((slot, index) => {
    if (!eaten(slot) || (context.from && slot.date < context.from)) {
      return;
    }
    if (!slot.leftovers) {
      addRecipe(add, week, index, context);
    }
    // Without a dish, what went with it shows no more and is not bought.
    if (!servedRecipeId(week.slots, index)) {
      return;
    }
    const count = portions(slot.guests, context.people);
    for (const extra of (slot.extras ?? []).filter((e) => !e.off)) {
      const unit = context.byId.get(extra.ingredientId)?.unit ?? "g";
      add(extra.ingredientId, unit, extra.quantity * count, [
        { date: slot.date, meal: slot.meal },
      ]);
    }
  });
  return [...needs.values()].filter((need) => need.quantity !== 0);
}

/**
 * A quantity easy to buy (REC-31, CRS-04): pieces and bunches up to the
 * next whole one, grams and millilitres up to the next 5.
 * @param {number|null} quantity The quantity, in its unit.
 * @param {string} unit The unit.
 * @returns {number|null} The rounded quantity.
 */
export function roundedQuantity(quantity, unit) {
  if (quantity === null) {
    return null;
  }
  const step = ["g", "ml"].includes(unit) ? 5 : 1;
  return Math.max(step, Math.ceil(quantity / step - 1e-9) * step);
}
