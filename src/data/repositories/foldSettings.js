import { SETTINGS_ID } from "./householdSettings.js";

// The sections left open, by screen (LIS-06, I8).
export function foldSettings(table, write) {
  return {
    /** @returns {Promise<string[]>} The names of the sections left open. */
    async getOpenFolds() {
      const found = (await table.get(SETTINGS_ID))?.openFolds;
      return Array.isArray(found) ? found : [];
    },

    /** @param {string[]} openFolds The names of the sections left open. */
    setOpenFolds: (openFolds) => write({ openFolds }),
  };
}
