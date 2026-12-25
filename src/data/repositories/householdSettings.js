import { DAYS } from "../../domain/menus/dates.js";
import { plannedMealsOf } from "../../domain/menus/plannedMeals.js";
import { limitsOf } from "../../domain/menus/week.js";
import { MEALS } from "../../domain/recipes/recipeRules.js";
import { pantryOf } from "../../domain/shopping/pantry.js";

// There is a single settings record per device.
export const SETTINGS_ID = "settings";

// The saved limits, with those of some days changed.
function withDays(record, days, limitsFrom) {
  const saved = record?.dayLimits;
  const changed = days.map((day) => [
    day,
    { ...limitsOf(saved, day), ...limitsFrom(saved) },
  ]);
  return { dayLimits: { ...saved, ...Object.fromEntries(changed) } };
}

// The time limits of each day of the week (2.2).
function dayLimitSettings(table, write) {
  return {
    /** @returns {Promise<object>} The time limits of each day (MEN-01). */
    async getDayLimits() {
      const saved = (await table.get(SETTINGS_ID))?.dayLimits;
      return Object.fromEntries(DAYS.map((day) => [day, limitsOf(saved, day)]));
    },

    /**
     * Changes the time limits of some days of the week (MEN-01). A limit that
     * is not given stays as saved.
     * @param {string[]} days Days of DAYS.
     * @param {{prep?: number|null, cook?: number|null}} limits In minutes.
     */
    setDayLimits: (days, limits) =>
      write((record) => withDays(record, days, () => limits)),

    /**
     * Gives some days the limits saved for another (MEN-03).
     * @param {string} from The day to copy.
     * @param {string[]} days Days of DAYS.
     */
    copyDayLimits: (from, days) =>
      write((record) =>
        withDays(record, days, (saved) => limitsOf(saved, from)),
      ),
  };
}

// The budget of the household, the time limits of each day and the foods
// always in stock (lot 5).
export function householdSettings(table, write) {
  return {
    /** @returns {Promise<number|null>} The budget of the household (FOY-16). */
    async getHouseholdBudget() {
      return (await table.get(SETTINGS_ID))?.householdBudget ?? null;
    },

    /** @param {number|null} householdBudget 1 to 3, or none (S20). */
    setHouseholdBudget: (householdBudget) => write({ householdBudget }),

    ...dayLimitSettings(table, write),
    ...plannedMealSettings(table, write),

    /** @returns {Promise<string[]>} The foods always in stock (CRS-03). */
    async getPantry() {
      return pantryOf((await table.get(SETTINGS_ID))?.pantry);
    },

    /** Puts a food among those always in stock, or takes it out (S23). */
    setInPantry: (ingredientId, on) =>
      write((record) => {
        const others = pantryOf(record?.pantry).filter(
          (id) => id !== ingredientId,
        );
        return { pantry: on ? [...others, ingredientId] : others };
      }),

    ...fridgeSettings(table, write),
    ...landmarkSettings(table, write),
  };
}

// The meals the household plans, whatever the week (MEN-32). Those skipped
// are kept, so that nothing saved means every meal.
function plannedMealSettings(table, write) {
  return {
    /** @returns {Promise<string[]>} The meals planned, in their order. */
    async getPlannedMeals() {
      return plannedMealsOf((await table.get(SETTINGS_ID))?.skippedMeals);
    },

    /** Plans these meals every week, and skips the others. */
    setPlannedMeals: (planned) =>
      write(() => ({
        skippedMeals: MEALS.filter((meal) => !planned.includes(meal)),
      })),

    /** Plans a meal every week, or skips it; the last one stays planned. */
    setMealPlanned: (meal, on) =>
      write((record) => {
        const planned = plannedMealsOf(record?.skippedMeals);
        const left = MEALS.filter((m) =>
          m === meal ? on : planned.includes(m),
        );
        const kept = left.length > 0 ? left : planned;
        return { skippedMeals: MEALS.filter((m) => !kept.includes(m)) };
      }),
  };
}

// The foods last ticked to cook with what is left (DIS-01), and for how many
// when nobody is in the household yet (DIS-06).
function fridgeSettings(table, write) {
  return {
    /** @returns {Promise<string[]>} The foods ticked last time. */
    async getFridgeFoods() {
      return (await table.get(SETTINGS_ID))?.fridgeFoods ?? [];
    },

    /** @param {string[]} fridgeFoods The foods ticked. */
    setFridgeFoods: (fridgeFoods) => write({ fridgeFoods }),

    /** @returns {Promise<number|null>} How many eat, or null if never told. */
    async getFridgePeople() {
      return (await table.get(SETTINGS_ID))?.fridgePeople ?? null;
    },

    /** @param {number} fridgePeople How many eat. */
    setFridgePeople: (fridgePeople) => write({ fridgePeople }),
  };
}

// Whether the landmarks of the journal show (J10).
function landmarkSettings(table, write) {
  return {
    /** @returns {Promise<boolean>} Whether the landmarks show. */
    async getLandmarks() {
      return (await table.get(SETTINGS_ID))?.landmarks ?? true;
    },

    /** @param {boolean} landmarks Whether the landmarks show. */
    setLandmarks: (landmarks) => write({ landmarks }),
  };
}
