import { DAYS } from "../../domain/menus/dates.js";
import { limitsOf } from "../../domain/menus/week.js";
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

    ...landmarkSettings(table, write),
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
