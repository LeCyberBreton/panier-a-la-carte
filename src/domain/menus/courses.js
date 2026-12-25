import { seasonOf } from "../recipes/seasons.js";
import { portionOf, suitsGuests } from "./extraPortions.js";
import { servedRecipeId } from "./leftovers.js";

// What follows the dish of a lunch or a dinner (MEN-34), in this order.
export const COURSES = ["cheese", "dessert"];
const MAINS = ["lunch", "dinner"];
// How many foods of a kind a week uses, so that few are bought.
const AT_MOST = { cheese: 3, fruit: 4, other: 2 };
export const DEFAULT_CHEESE = { on: true, skipped: [] };

const isFruit = (entry) => entry.foodGroup === "fruit";

/**
 * Whether a meal takes a cheese and a dessert: a lunch or a dinner with a
 * dish, cooked or left over.
 * @param {object[]} slots The slots of the week.
 * @param {number} index The meal.
 * @returns {boolean} Whether it does.
 */
export const takesCourses = (slots, index) =>
  MAINS.includes(slots[index].meal) &&
  slots[index].state !== "noMeal" &&
  !slots[index].freeText &&
  Boolean(servedRecipeId(slots, index));

/**
 * The foods that a meal can have as its cheese or its dessert: of the season
 * of its date, suited to every guest, and for a cheese none of the types
 * unticked (MEN-35). No cheese at all when they are turned off (MEN-36).
 * @param {"cheese"|"dessert"} kind What is looked for.
 * @param {object} slot The meal.
 * @param {object} context byId, nutrition, people, and cheese: {on, skipped}.
 * @returns {object[]} The foods, in a fixed order.
 */
export function courseChoices(kind, slot, context) {
  const { on, skipped } = context.cheese ?? DEFAULT_CHEESE;
  if (kind === "cheese" && !on) {
    return [];
  }
  const season = seasonOf(slot.date);
  return [...context.byId.values()]
    .filter(
      ({ course }) =>
        course?.kind === kind &&
        course.seasons.includes(season) &&
        !course.types.some((type) => skipped.includes(type)),
    )
    .filter((entry) => suitsGuests(entry, slot, context))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** @returns {object} A food as a slot keeps it beside its dish. */
export const courseExtra = (kind, entry, nutrition) => ({
  kind,
  ingredientId: entry.id,
  quantity: portionOf(entry, nutrition),
  off: false,
});

// A new food while the week has few, then the one eaten the longest ago; not
// one that is in the dish, if there is another.
function pick(found, { eaten, inDish, atMost, random }) {
  const others = found.filter((entry) => !inDish.has(entry.id));
  const pool = others.length > 0 ? others : found;
  const known = found.filter((entry) => eaten.includes(entry.id));
  const fresh = pool.filter((entry) => !eaten.includes(entry.id));
  if (fresh.length > 0 && known.length < atMost) {
    return fresh[Math.floor(random() * fresh.length)];
  }
  const last = (entry) => eaten.lastIndexOf(entry.id);
  const again = pool.filter((entry) => eaten.includes(entry.id));
  return [...(again.length > 0 ? again : pool)].sort(
    (a, b) => last(a) - last(b),
  )[0];
}

// Two fruits for one other dessert; one for one without cheese, for the
// dairy products of the week.
function dessertPool(found, index, slots, context) {
  const place = slots
    .slice(0, index)
    .filter((slot) => MAINS.includes(slot.meal)).length;
  const { on } = context.cheese ?? DEFAULT_CHEESE;
  const wantsFruit = on ? place % 3 !== 2 : place % 2 === 0;
  const wanted = found.filter((entry) => isFruit(entry) === wantsFruit);
  return wanted.length > 0 ? wanted : found;
}

/**
 * A cheese and a dessert for a meal, as far as some suit it.
 * @param {object[]} slots The 28 slots.
 * @param {number} index The meal.
 * @param {string[]} eaten The foods of the week so far, in order (eatenIn).
 * @param {object} context As proposeCourses.
 * @returns {object[]} None, one or two extras.
 */
export function coursesOf(slots, index, eaten, context) {
  const recipe = context.byRecipe.get(servedRecipeId(slots, index));
  const inDish = new Set(recipe?.lines.map((line) => line.ingredientId));
  return COURSES.flatMap((kind) => {
    const found = courseChoices(kind, slots[index], context);
    const pool =
      kind === "dessert" ? dessertPool(found, index, slots, context) : found;
    if (pool.length === 0) {
      return [];
    }
    const other = isFruit(pool[0]) ? "fruit" : "other";
    const atMost = AT_MOST[kind === "cheese" ? "cheese" : other];
    const entry = pick(pool, { ...context, eaten, inDish, atMost });
    return [courseExtra(kind, entry, context.nutrition)];
  });
}

/** @returns {boolean} Whether an extra is a cheese or a dessert. */
export const isCourse = (extra) => COURSES.includes(extra.kind);

/** @returns {string[]} The cheeses and desserts that slots hold. */
export const eatenIn = (slots) =>
  slots.flatMap((slot) =>
    (slot.extras ?? [])
      .filter((extra) => isCourse(extra) && !extra.off)
      .map((extra) => extra.ingredientId),
  );

/**
 * Gives a cheese and a dessert to the lunches and dinners of a week
 * (MEN-34), few different ones, in turn.
 * @param {object[]} slots The 28 slots, filled.
 * @param {object} context byId, nutrition, people, byRecipe, random, cheese,
 *   and open: whether a slot can take them.
 * @returns {object[]} The slots, with their cheese and dessert.
 */
export function proposeCourses(slots, context) {
  const result = [...slots];
  const eaten = eatenIn(slots);
  slots.forEach((slot, index) => {
    if (context.open(index) && takesCourses(slots, index)) {
      const added = coursesOf(slots, index, eaten, context);
      eaten.push(...added.map((extra) => extra.ingredientId));
      result[index] = { ...slot, extras: [...(slot.extras ?? []), ...added] };
    }
  });
  return result;
}
