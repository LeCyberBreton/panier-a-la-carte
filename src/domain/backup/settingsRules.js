import { BACKDROP_LEVELS, DEFAULT_BACKDROP } from "../appearance/backdrop.js";
import { DEFAULT_THRESHOLD } from "../prices/alerts.js";
import { DEFAULT_TOLERANCE } from "../prices/checkout.js";
import { CHEESE_TYPES } from "../ingredients/courses.js";
import { isSkippedMeals } from "../menus/plannedMeals.js";
import { PEOPLE } from "../recipes/portions.js";
import { isDayLimits } from "./weekRules.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isOneOf = (values) => (value) => values.includes(value);
const orNull = (isValid) => (value) => value === null || isValid(value);
const isAmount = (value) => Number.isFinite(value) && value > 0;
const isCents = (value) => Number.isInteger(value) && value >= 0;
const isPeople = (value) =>
  Number.isInteger(value) && value >= PEOPLE.least && value <= PEOPLE.most;
const isFlag = (value) => typeof value === "boolean";
const isTextList = (value) => Array.isArray(value) && value.every(isText);
const isTime = (value) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

/** What the settings of a device hold in a backup (JSN-13). */
export const SETTINGS_RULES = {
  language: isText,
  priceThreshold: isAmount,
  recipeBackupAt: orNull(isTime),
  recipeReminder: isFlag,
  suspendedProjectRecipes: isTextList,
  householdBudget: orNull(isOneOf([1, 2, 3])),
  dayLimits: isDayLimits,
  skippedMeals: isSkippedMeals,
  cheeseInMenus: isFlag,
  skippedCheeses: (value) =>
    Array.isArray(value) && value.every(isOneOf(CHEESE_TYPES)),
  pantry: orNull(isTextList),
  backdrop: isOneOf(BACKDROP_LEVELS),
  checkoutTolerance: isCents,
  landmarks: isFlag,
  priceEntry: isFlag,
  openFolds: isTextList,
  fridgeFoods: isTextList,
  fridgePeople: orNull(isPeople),
  cookingAwake: isFlag,
  cookingAloud: isFlag,
};

/** The settings a file made before them stands for (DAT-10). */
export const SETTINGS_DEFAULTS = {
  priceThreshold: DEFAULT_THRESHOLD,
  recipeBackupAt: null,
  recipeReminder: true,
  suspendedProjectRecipes: [],
  householdBudget: null,
  dayLimits: null,
  skippedMeals: [],
  cheeseInMenus: true,
  skippedCheeses: [],
  pantry: null,
  backdrop: DEFAULT_BACKDROP,
  checkoutTolerance: DEFAULT_TOLERANCE,
  landmarks: true,
  priceEntry: true,
  openFolds: [],
  fridgeFoods: [],
  fridgePeople: null,
  cookingAwake: true,
  cookingAloud: false,
};
