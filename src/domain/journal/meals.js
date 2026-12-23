import { addDays } from "../menus/dates.js";
import { servedRecipeId } from "../menus/leftovers.js";
import { MEALS } from "../recipes/recipeRules.js";

/** What an entry says of a meal planned before it (J6, JRN-05). */
export const MEAL_STATES = ["eaten", "skipped", "changed"];

/** How far back the planned meals are offered, in days (J6). */
const WINDOW_DAYS = 1;

/**
 * The time a meal is taken at, for the window of 24 hours (2.11): a meal has
 * a place in the day, not a time of its own.
 */
export const MEAL_TIMES = {
  breakfast: "08:00",
  lunch: "12:30",
  snack: "16:00",
  dinner: "19:30",
};

const isText = (value) => typeof value === "string" && value.trim() !== "";

/**
 * A meal linked to an entry (J6): the day and the meal it was planned for,
 * what became of it, its name and its ingredients of the moment (DAT-08), and
 * what was eaten instead when it changed (JRN-05).
 * @param {unknown} value
 */
export const isMealMark = (value) =>
  value !== null &&
  typeof value === "object" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
  MEALS.includes(value.meal) &&
  MEAL_STATES.includes(value.state) &&
  typeof value.name === "string" &&
  Array.isArray(value.ingredientIds) &&
  value.ingredientIds.every(isText) &&
  typeof value.eaten === "string";

/** @returns {object[]} The meals of an entry, none for an older one. */
export const mealsOf = (entry) => entry.meals ?? [];

/**
 * Whether a planned meal falls in the 24 hours before a moment (J6).
 * @param {string} date The day of the meal.
 * @param {string} meal The meal.
 * @param {string} at A moment, "AAAA-MM-JJTHH:MM".
 */
export function isBefore(date, meal, at) {
  const moment = `${date}T${MEAL_TIMES[meal]}`;
  const start = `${addDays(at.slice(0, 10), -WINDOW_DAYS)}T${at.slice(11)}`;
  return moment > start && moment <= at;
}

// What a slot gives: the recipe it serves, or the free text of a free meal.
function contentOf(slots, index, recipes) {
  const slot = slots[index];
  const recipe = recipes.get(servedRecipeId(slots, index));
  if (recipe) {
    const ids = recipe.lines.filter((line) => !line.optional);
    return {
      name: recipe.title,
      ingredientIds: [...new Set(ids.map((line) => line.ingredientId))],
    };
  }
  return slot.freeText.trim()
    ? { name: slot.freeText.trim(), ingredientIds: [] }
    : null;
}

/**
 * The meals planned in the 24 hours before an entry, for a person who was a
 * guest, to confirm (JRN-04, J6): each as eaten, to be changed by the user.
 * Meals with nothing planned or marked "no meal" are not offered.
 * @param {{weeks: object[], recipes: Map<string, object>, personId: string|null,
 *   at: string}} context The weeks, the recipes by id, the person and the
 *   moment of the entry.
 * @returns {object[]} Meals marked "eaten", the earliest first.
 */
export function proposedMeals({ weeks, recipes, personId, at }) {
  if (!personId) {
    return [];
  }
  const found = [];
  for (const week of weeks) {
    week.slots.forEach((slot, index) => {
      if (
        slot.state === "noMeal" ||
        !slot.guests.includes(personId) ||
        !isBefore(slot.date, slot.meal, at)
      ) {
        return;
      }
      const content = contentOf(week.slots, index, recipes);
      if (content) {
        found.push({
          date: slot.date,
          meal: slot.meal,
          state: "eaten",
          ...content,
          eaten: "",
        });
      }
    });
  }
  return found.sort((a, b) =>
    `${a.date}T${MEAL_TIMES[a.meal]}`.localeCompare(
      `${b.date}T${MEAL_TIMES[b.meal]}`,
    ),
  );
}

/**
 * The meals proposed again after the person or the moment changed: what was
 * already marked for a meal that is still proposed is kept.
 * @param {object[]} proposed The meals proposed now.
 * @param {object[]} marked The meals as the user left them.
 */
export const keepMarks = (proposed, marked) =>
  proposed.map((meal) => {
    const same = marked.find(
      ({ date, meal: kind }) => date === meal.date && kind === meal.meal,
    );
    return same ? { ...meal, state: same.state, eaten: same.eaten } : meal;
  });

/**
 * The meals to keep with an entry: what was eaten instead is kept only for a
 * meal that changed (JRN-05).
 * @param {object[]} meals
 */
export const cleanMeals = (meals) =>
  meals.map(({ eaten, ...meal }) => ({
    ...meal,
    eaten: meal.state === "changed" ? eaten.trim() : "",
  }));
