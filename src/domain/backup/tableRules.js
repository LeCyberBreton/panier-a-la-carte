import { BACKDROP_LEVELS, DEFAULT_BACKDROP } from "../appearance/backdrop.js";
import { DEFAULT_THRESHOLD } from "../prices/alerts.js";
import { DEFAULT_TOLERANCE } from "../prices/checkout.js";
import { PRICE_ORIGINS } from "../prices/origins.js";
import { isSkippedMeals } from "../menus/plannedMeals.js";
import { AISLES } from "../shopping/aisles.js";
import { BASE_UNITS } from "../shopping/quantity.js";
import { isRole } from "../substitutions/roles.js";
import { isLimitMap } from "../ingredients/subgroups.js";
import { RECIPE_RULES } from "../recipes/recipeRules.js";
import { CHECKOUT_DEFAULTS, CHECKOUT_RULES } from "./checkoutRules.js";
import { JOURNAL_ENTRY_DEFAULTS, JOURNAL_ENTRY_RULES } from "./journalRules.js";
import { PERSON_DEFAULTS, PERSON_RULES } from "./personRules.js";
import {
  SHOPPING_ITEM_DEFAULTS,
  SHOPPING_ITEM_RULES,
  SHOPPING_LIST_DEFAULTS,
  SHOPPING_LIST_RULES,
} from "./shoppingRules.js";
import { WEEK_DEFAULTS, WEEK_RULES, isDayLimits } from "./weekRules.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isOneOf = (values) => (value) => values.includes(value);
const orNull = (isValid) => (value) => value === null || isValid(value);
const isAmount = (value) => Number.isFinite(value) && value > 0;
const isCents = (value) => Number.isInteger(value) && value >= 0;
const isFlag = (value) => typeof value === "boolean";
const isTextList = (value) => Array.isArray(value) && value.every(isText);
const isAisle = isOneOf(AISLES);
const isAisleOrder = (value) => Array.isArray(value) && value.every(isAisle);
const isTime = (value) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));
/**
 * What a record of each exported table holds, besides the common fields. Any
 * other field of a file is ignored (JSN-13). Add the rules of a new table here
 * when its store is added to the database schema.
 */
export const TABLE_RULES = {
  settings: {
    language: isText,
    priceThreshold: isAmount,
    recipeBackupAt: orNull(isTime),
    recipeReminder: isFlag,
    suspendedProjectRecipes: isTextList,
    householdBudget: orNull(isOneOf([1, 2, 3])),
    dayLimits: isDayLimits,
    skippedMeals: isSkippedMeals,
    pantry: orNull(isTextList),
    backdrop: isOneOf(BACKDROP_LEVELS),
    checkoutTolerance: isCents,
    landmarks: isFlag,
    priceEntry: isFlag,
    openFolds: isTextList,
  },
  shoppingList: SHOPPING_LIST_RULES,
  shoppingItem: SHOPPING_ITEM_RULES,
  store: { name: isText, aisleOrder: isAisleOrder },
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
  settings: {
    priceThreshold: DEFAULT_THRESHOLD,
    recipeBackupAt: null,
    recipeReminder: true,
    suspendedProjectRecipes: [],
    householdBudget: null,
    dayLimits: null,
    skippedMeals: [],
    pantry: null,
    backdrop: DEFAULT_BACKDROP,
    checkoutTolerance: DEFAULT_TOLERANCE,
    landmarks: true,
    priceEntry: true,
    openFolds: [],
  },
  shoppingList: SHOPPING_LIST_DEFAULTS,
  checkout: CHECKOUT_DEFAULTS,
  journalEntry: JOURNAL_ENTRY_DEFAULTS,
  shoppingItem: SHOPPING_ITEM_DEFAULTS,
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
