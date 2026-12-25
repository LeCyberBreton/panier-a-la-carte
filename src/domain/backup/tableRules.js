import { PRICE_ORIGINS } from "../prices/origins.js";
import { AISLES } from "../shopping/aisles.js";
import { BASE_UNITS } from "../shopping/quantity.js";
import { isRole } from "../substitutions/roles.js";
import { CHEESE_TYPES, OWN_CATEGORIES } from "../ingredients/courses.js";
import { isLimitMap } from "../ingredients/subgroups.js";
import { RECIPE_RULES } from "../recipes/recipeRules.js";
import { CHECKOUT_DEFAULTS, CHECKOUT_RULES } from "./checkoutRules.js";
import { JOURNAL_ENTRY_DEFAULTS, JOURNAL_ENTRY_RULES } from "./journalRules.js";
import { PERSON_DEFAULTS, PERSON_RULES } from "./personRules.js";
import { SETTINGS_DEFAULTS, SETTINGS_RULES } from "./settingsRules.js";
import {
  SHOPPING_ITEM_DEFAULTS,
  SHOPPING_ITEM_RULES,
  SHOPPING_LIST_DEFAULTS,
  SHOPPING_LIST_RULES,
  STORE_DEFAULTS,
  STORE_RULES,
} from "./shoppingRules.js";
import { WEEK_DEFAULTS, WEEK_RULES } from "./weekRules.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isOneOf = (values) => (value) => values.includes(value);
const orNull = (isValid) => (value) => value === null || isValid(value);
const isAmount = (value) => Number.isFinite(value) && value > 0;
const isCents = (value) => Number.isInteger(value) && value >= 0;
const isFlag = (value) => typeof value === "boolean";
const isAisle = isOneOf(AISLES);
const isTime = (value) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));
/**
 * What a record of each exported table holds, besides the common fields. Any
 * other field of a file is ignored (JSN-13). Add the rules of a new table here
 * when its store is added to the database schema.
 */
export const TABLE_RULES = {
  settings: SETTINGS_RULES,
  shoppingList: SHOPPING_LIST_RULES,
  shoppingItem: SHOPPING_ITEM_RULES,
  store: STORE_RULES,
  person: PERSON_RULES,
  week: WEEK_RULES,
  checkout: CHECKOUT_RULES,
  journalEntry: JOURNAL_ENTRY_RULES,

  recurringItem: {
    label: isText,
    quantity: orNull(isAmount),
    unit: orNull(isOneOf(BASE_UNITS)),
    storeId: orNull(isText),
  },
  customIngredient: {
    baseId: orNull(isText),
    name: orNull(isText),
    aisle: orNull(isAisle),
    unit: orNull(isOneOf(BASE_UNITS)),
    pieceWeightG: orNull(isAmount),
    densityGPerMl: orNull(isAmount),
    thresholds: isLimitMap,
    category: orNull(isOneOf(OWN_CATEGORIES)),
    cheeseTypes: (value) =>
      Array.isArray(value) && value.every(isOneOf(CHEESE_TYPES)),
  },
  customSubstitution: {
    fromId: isText,
    toId: isText,
    ratio: isAmount,
    role: isRole,
    note: orNull(isText),
  },
  aisleMemory: {
    storeId: orNull(isText),
    label: isText,
    aisle: orNull(isAisle),
  },
  product: {
    label: isText,
    brand: orNull(isText),
    quantity: orNull(isAmount),
    unit: isOneOf(BASE_UNITS),
    byWeight: isFlag,
  },
  priceRecord: {
    productId: isText,
    storeId: orNull(isText),
    cents: isCents,
    discountCents: isCents,
    quantity: isAmount,
    unit: isOneOf(BASE_UNITS),
    date: isTime,
    origin: isOneOf(PRICE_ORIGINS),
  },
  recipe: RECIPE_RULES,
};

/**
 * Fields added to a table after its first release, with the value a file made
 * before them stands for (DAT-10).
 */
export const TABLE_DEFAULTS = {
  person: PERSON_DEFAULTS,
  week: WEEK_DEFAULTS,
  settings: SETTINGS_DEFAULTS,
  shoppingList: SHOPPING_LIST_DEFAULTS,
  checkout: CHECKOUT_DEFAULTS,
  journalEntry: JOURNAL_ENTRY_DEFAULTS,
  shoppingItem: SHOPPING_ITEM_DEFAULTS,
  store: STORE_DEFAULTS,
  customIngredient: { category: null, cheeseTypes: [] },
};

/**
 * Fields of a record that have their own date and are merged apart from the
 * rest: what was bought, apart from what is to be bought (JSN-22).
 */
export const PURCHASE_GROUPS = {
  shoppingItem: {
    fields: ["status", "replacement", "priceRecordIds"],
    time: "purchaseUpdatedAt",
  },
};
