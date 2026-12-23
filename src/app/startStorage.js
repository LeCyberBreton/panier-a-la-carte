import { createDatabase } from "../data/db/createDatabase.js";
import { databaseName } from "../data/db/schema.js";
import { createAisleMemoryRepository } from "../data/repositories/aisleMemoryRepository.js";
import { createBackupRepository } from "../data/repositories/backupRepository.js";
import { createCustomIngredientRepository } from "../data/repositories/customIngredientRepository.js";
import { createCustomSubstitutionRepository } from "../data/repositories/customSubstitutionRepository.js";
import { createSharedListRepository } from "../data/repositories/sharedListRepository.js";
import { createReceptionRepository } from "../data/repositories/receptionRepository.js";
import { createRecipeRepository } from "../data/repositories/recipeRepository.js";
import { createPersonRepository } from "../data/repositories/personRepository.js";
import { createWeekRepository } from "../data/repositories/weekRepository.js";
import { createPriceRepository } from "../data/repositories/priceRepository.js";
import { createSettingsRepository } from "../data/repositories/settingsRepository.js";
import { createShoppingItemRepository } from "../data/repositories/shoppingItemRepository.js";
import { createShoppingListRepository } from "../data/repositories/shoppingListRepository.js";
import { createRecurringRepository } from "../data/repositories/recurringRepository.js";
import { createCheckoutRepository } from "../data/repositories/checkoutRepository.js";
import { createJournalRepository } from "../data/repositories/journalRepository.js";
import { createStoreRepository } from "../data/repositories/storeRepository.js";
import { createTourRepository } from "../data/repositories/tourRepository.js";
import { watchedFoods } from "../data/repositories/watchedFoods.js";
import {
  isStorageNearlyFull,
  requestPersistence,
} from "../data/storage/persistence.js";

// What the screens of the shopping lists read and write.
function shoppingRepositories(database, { settings, backup, people }) {
  return {
    lists: createShoppingListRepository(database),
    items: createShoppingItemRepository(database),
    stores: createStoreRepository(database),
    recurring: createRecurringRepository(database),
    checkouts: createCheckoutRepository(database),
    aisles: createAisleMemoryRepository(database),
    prices: createPriceRepository(database),
    reception: createReceptionRepository(database),
    sharing: createSharedListRepository(database),
    backup,
    priceThreshold: () => settings.getPriceThreshold(),
    checkoutTolerance: () => settings.getCheckoutTolerance(),
    priceEntry: () => settings.getPriceEntry(),
    setPriceEntry: (on) => settings.setPriceEntry(on),
    pantry: () => settings.getPantry(),
    setInPantry: (id, on) => settings.setInPantry(id, on),
    watched: () => watchedFoods(settings, people),
    ownIngredients: () => createCustomIngredientRepository(database).all(),
  };
}

async function openRepositories(mode, factory) {
  const database = createDatabase(databaseName(mode), factory);
  await database.open();
  const settings = createSettingsRepository(database);
  const backup = createBackupRepository(database);
  const tours = createTourRepository(database);
  const people = createPersonRepository(database);
  const shopping = shoppingRepositories(database, { settings, backup, people });
  return {
    settings,
    backup,
    tours,
    shopping,
    ingredients: createCustomIngredientRepository(database),
    substitutions: createCustomSubstitutionRepository(database),
    recipes: createRecipeRepository(database),
    people,
    weeks: createWeekRepository(database),
    journal: createJournalRepository(database),
    savedLanguage: await settings.getLanguage(),
    savedTheme: await settings.getTheme(),
    savedFolds: await settings.getOpenFolds(),
  };
}

// A refusal, or a browser that cannot answer, is not an error for the user:
// the data stays in the normal storage, which the notice already covers.
const ignoreFailure = (fallback) => () => fallback;

/**
 * Opens the local database and checks the storage, without ever stopping the
 * application: when the storage cannot be used, the reason is returned.
 * @param {{mode: string, storage?: StorageManager, database?: object}} options
 *   Build mode, the browser's storage manager, and Dexie options for tests.
 * @returns {Promise<{settings: object|null, backup: object|null,
 *   tours: object|null, shopping: object|null, ingredients: object|null,
 *   substitutions: object|null, recipes: object|null, people: object|null,
 *   weeks: object|null, journal: object|null,
 *   savedLanguage: string|null, savedTheme: string|null,
 *   savedFolds: string[],
 *   issue: {kind: "unavailable", error: unknown}|null, nearlyFull: boolean}>}
 */
export async function startStorage({ mode, storage, database }) {
  let opened = {
    settings: null,
    backup: null,
    tours: null,
    shopping: null,
    ingredients: null,
    substitutions: null,
    recipes: null,
    people: null,
    weeks: null,
    journal: null,
    savedLanguage: null,
    savedTheme: null,
    savedFolds: [],
  };
  let issue = null;
  try {
    opened = await openRepositories(mode, database);
  } catch (error) {
    issue = { kind: "unavailable", error };
  }
  await requestPersistence(storage).catch(ignoreFailure("denied"));
  const nearlyFull = await isStorageNearlyFull(storage).catch(
    ignoreFailure(false),
  );
  return { ...opened, issue, nearlyFull };
}
