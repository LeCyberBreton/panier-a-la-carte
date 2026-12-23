import { DAYS } from "../../domain/menus/dates.js";
import { limitsOf } from "../../domain/menus/week.js";
import { pantryOf } from "../../domain/shopping/pantry.js";

// There is a single settings record per device.
export const SETTINGS_ID = "settings";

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

    /** @returns {Promise<object>} The time limits of each day (MEN-01). */
    async getDayLimits() {
      const saved = (await table.get(SETTINGS_ID))?.dayLimits;
      return Object.fromEntries(DAYS.map((day) => [day, limitsOf(saved, day)]));
    },

    /**
     * Gives some days of the week the same time limits (MEN-01, MEN-03).
     * @param {string[]} days Days of DAYS.
     * @param {{prep: number|null, cook: number|null}} limits In minutes.
     */
    async setDayLimits(days, limits) {
      const saved = (await table.get(SETTINGS_ID))?.dayLimits ?? {};
      const changed = Object.fromEntries(days.map((day) => [day, limits]));
      await write({ dayLimits: { ...saved, ...changed } });
    },

    /** @returns {Promise<string[]>} The foods always in stock (CRS-03). */
    async getPantry() {
      return pantryOf((await table.get(SETTINGS_ID))?.pantry);
    },

    /** @param {string[]} pantry Ingredient identifiers (S23). */
    setPantry: (pantry) => write({ pantry }),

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
