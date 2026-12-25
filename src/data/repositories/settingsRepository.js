import { backdropOf } from "../../domain/appearance/backdrop.js";
import { themeOf } from "../../domain/appearance/theme.js";
import { DEFAULT_THRESHOLD } from "../../domain/prices/alerts.js";
import { DEFAULT_TOLERANCE } from "../../domain/prices/checkout.js";
import { changeRecord, currentTime, newRecord } from "../records.js";
import { cheeseSettings } from "./cheeseSettings.js";
import { cookingSettings } from "./cookingSettings.js";
import { foldSettings } from "./foldSettings.js";
import { SETTINGS_ID, householdSettings } from "./householdSettings.js";
import { changesFrom } from "./recordTable.js";

// Writes nothing when the value is already the saved one. A change made from
// the saved settings is a function of them, read in the same transaction.
const save = (database, table, now) => (change) =>
  database.transaction("rw", table, async () => {
    const record = await table.get(SETTINGS_ID);
    const changes = changesFrom(change, record);
    const [[field, value]] = Object.entries(changes);
    if (record?.[field] === value) {
      return;
    }
    // Every settings record holds a language and a threshold.
    const first = { language: "fr", priceThreshold: DEFAULT_THRESHOLD };
    await table.put(
      record
        ? changeRecord(record, changes, now)
        : newRecord({ ...first, ...changes }, { id: SETTINGS_ID, now }),
    );
  });

// When the recipes were last saved to a file, and the weekly reminder (SAV-06).
function recipeBackupSettings(table, write) {
  return {
    /**
     * @returns {Promise<{lastAt: string|null, reminder: boolean}>} When the
     *   recipes were last saved to a file, and whether to remind it each week
     *   (SAV-06).
     */
    async getRecipeBackup() {
      const record = await table.get(SETTINGS_ID);
      return {
        lastAt: record?.recipeBackupAt ?? null,
        reminder: record?.recipeReminder ?? true,
      };
    },

    /** @param {string} recipeBackupAt When the recipes were saved, ISO 8601. */
    setRecipeBackupAt: (recipeBackupAt) => write({ recipeBackupAt }),

    /** @param {boolean} recipeReminder Whether to remind it each week. */
    setRecipeReminder: (recipeReminder) => write({ recipeReminder }),
  };
}

// The recipes of the project the user suspended: they are read only (SUS-01).
function projectRecipeSettings(table, write) {
  const suspendedIn = (record) => record?.suspendedProjectRecipes ?? [];
  return {
    /** @returns {Promise<string[]>} The suspended recipes of the project. */
    getSuspendedProjectRecipes: async () =>
      suspendedIn(await table.get(SETTINGS_ID)),

    /** Suspends or reactivates a recipe of the project. */
    setProjectRecipeSuspended: (id, on) =>
      write((record) => {
        const others = suspendedIn(record).filter((other) => other !== id);
        return { suspendedProjectRecipes: on ? [...others, id] : others };
      }),
  };
}

// When a price is said to move (REF-20), the difference accepted at the till
// (C4), and whether prices are noted while shopping (ALG-03).
function priceSettings(table, write) {
  return {
    /** @returns {Promise<number>} The smallest change signalled, in percent. */
    async getPriceThreshold() {
      const record = await table.get(SETTINGS_ID);
      return record?.priceThreshold ?? DEFAULT_THRESHOLD;
    },

    /** @param {number} priceThreshold In percent (REF-20). */
    setPriceThreshold: (priceThreshold) => write({ priceThreshold }),

    /** @returns {Promise<number>} The difference accepted at the till (C4). */
    async getCheckoutTolerance() {
      const record = await table.get(SETTINGS_ID);
      return record?.checkoutTolerance ?? DEFAULT_TOLERANCE;
    },

    /** @param {number} checkoutTolerance In whole cents. */
    setCheckoutTolerance: (checkoutTolerance) => write({ checkoutTolerance }),

    /** @returns {Promise<boolean>} Whether ticking asks for the price (ALG-03). */
    async getPriceEntry() {
      return (await table.get(SETTINGS_ID))?.priceEntry ?? true;
    },

    /** @param {boolean} priceEntry Whether a price is offered after a tick. */
    setPriceEntry: (priceEntry) => write({ priceEntry }),
  };
}

/**
 * Reads and writes the settings of the device.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createSettingsRepository(database, { now = currentTime } = {}) {
  const table = database.table("settings");
  const write = save(database, table, now);

  return {
    /** @returns {Promise<string|null>} The saved language code, if any. */
    async getLanguage() {
      const record = await table.get(SETTINGS_ID);
      return record?.language ?? null;
    },

    /** @param {string} language The language code. */
    setLanguage: (language) => write({ language }),

    /** @returns {Promise<string>} The strength of the backgrounds (FND-05). */
    async getBackdrop() {
      return backdropOf((await table.get(SETTINGS_ID))?.backdrop);
    },

    /** @param {"normal"|"subtle"|"none"} backdrop The strength chosen. */
    setBackdrop: (backdrop) => write({ backdrop }),

    /** @returns {Promise<string>} The theme of the screens (THM-01). */
    async getTheme() {
      return themeOf((await table.get(SETTINGS_ID))?.theme);
    },

    /** @param {"light"|"dark"|"system"} theme The theme chosen. */
    setTheme: (theme) => write({ theme }),

    ...priceSettings(table, write),
    ...foldSettings(table, write),
    ...householdSettings(table, write),
    ...recipeBackupSettings(table, write),
    ...projectRecipeSettings(table, write),
    ...cheeseSettings(table, write),
    ...cookingSettings(table, write),
  };
}
