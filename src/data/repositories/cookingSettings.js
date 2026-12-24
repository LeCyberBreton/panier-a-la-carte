import { SETTINGS_ID } from "./householdSettings.js";

// The choices of the cooking mode, kept for the next recipe.
export function cookingSettings(table, write) {
  return {
    /**
     * @returns {Promise<{awake: boolean, aloud: boolean}>} Whether the screen
     *   stays on, and whether each step is read aloud when it shows.
     */
    async getCooking() {
      const record = await table.get(SETTINGS_ID);
      return {
        awake: record?.cookingAwake ?? true,
        aloud: record?.cookingAloud ?? false,
      };
    },

    /** @param {boolean} cookingAwake Whether the screen stays on. */
    setCookingAwake: (cookingAwake) => write({ cookingAwake }),

    /** @param {boolean} cookingAloud Whether each step is read aloud. */
    setCookingAloud: (cookingAloud) => write({ cookingAloud }),
  };
}
