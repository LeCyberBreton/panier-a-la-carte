import { SETTINGS_ID } from "./householdSettings.js";

// The cheeses of the menus: whether there are any (MEN-36), and the types
// unticked (MEN-35). Nothing saved means every cheese.
export function cheeseSettings(table, write) {
  return {
    /** @returns {Promise<{on: boolean, skipped: string[]}>} The choice. */
    async getCheese() {
      const record = await table.get(SETTINGS_ID);
      return {
        on: record?.cheeseInMenus ?? true,
        skipped: record?.skippedCheeses ?? [],
      };
    },

    /** @param {boolean} cheeseInMenus Whether the menus propose cheese. */
    setCheeseInMenus: (cheeseInMenus) => write({ cheeseInMenus }),

    /**
     * Changes which cheeses are ticked, among some types.
     * @param {string[]} types Types of CHEESE_TYPES.
     * @param {(ticked: string[]) => string[]} change From those ticked to
     *   those to tick.
     */
    setCheeseTypes: (types, change) =>
      write((record) => {
        const skipped = record?.skippedCheeses ?? [];
        const ticked = change(types.filter((type) => !skipped.includes(type)));
        return {
          skippedCheeses: [
            ...skipped.filter((type) => !types.includes(type)),
            ...types.filter((type) => !ticked.includes(type)),
          ],
        };
      }),
  };
}
