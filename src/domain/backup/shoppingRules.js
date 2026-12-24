import { isMealDate } from "../menus/dates.js";
import { MEALS } from "../recipes/recipeRules.js";
import { BASE_UNITS } from "../shopping/quantity.js";
import { AISLES } from "../shopping/aisles.js";
import { ITEM_STATUSES, LIST_STATES } from "../shopping/states.js";
import { ORDER_SOURCES } from "../shopping/storePath.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isOneOf = (values) => (value) => values.includes(value);
const orNull = (isValid) => (value) => value === null || isValid(value);
const isAmount = (value) => Number.isFinite(value) && value > 0;
const isFlag = (value) => typeof value === "boolean";
const isTextList = (value) => Array.isArray(value) && value.every(isText);
const isAisle = isOneOf(AISLES);
const isTime = (value) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));
const CHOICES = ["add", "max", "set"];
const isNumber = (value) => Number.isFinite(value);
const isContribution = (value) =>
  value !== null &&
  typeof value === "object" &&
  isText(value.sourceId) &&
  isTime(value.sourceUpdatedAt) &&
  CHOICES.includes(value.choice) &&
  (value.before === null || isNumber(value.before)) &&
  isNumber(value.delta) &&
  typeof value.separate === "boolean";
const isContributionList = (value) =>
  Array.isArray(value) && value.every(isContribution);

// The meals an item of a list is for (CRS-05): dates and meals only.
const isMealRefs = (value) =>
  Array.isArray(value) &&
  value.every(
    (ref) =>
      ref !== null &&
      typeof ref === "object" &&
      isMealDate(ref.date) &&
      MEALS.includes(ref.meal),
  );

// A food the week needs, left out of the list as always at home (CRS-03).
const isAtHome = (value) =>
  value !== null &&
  typeof value === "object" &&
  isText(value.ingredientId) &&
  isText(value.label) &&
  orNull(isAmount)(value.quantity) &&
  orNull(isOneOf(BASE_UNITS))(value.unit) &&
  orNull(isAisle)(value.aisle) &&
  isMealRefs(value.meals);

/**
 * A shopping list in a backup (CRS-09), the week it comes from, the first day
 * whose meals it counts and the foods left out as always at home.
 */
export const SHOPPING_LIST_RULES = {
  name: isText,
  state: isOneOf(LIST_STATES),
  weekId: orNull(isText),
  mealsFrom: orNull(isMealDate),
  atHome: (value) => Array.isArray(value) && value.every(isAtHome),
};

/** Fields added to the lists after their first release (DAT-10). */
export const SHOPPING_LIST_DEFAULTS = {
  weekId: null,
  mealsFrom: null,
  atHome: [],
};

/** An item of a shopping list in a backup. */
export const SHOPPING_ITEM_RULES = {
  listId: isText,
  label: isText,
  quantity: orNull(isAmount),
  unit: orNull(isOneOf(BASE_UNITS)),
  status: isOneOf(ITEM_STATUSES),
  replacement: orNull(isText),
  purchaseUpdatedAt: orNull(isTime),
  aisle: orNull(isAisle),
  storeId: orNull(isText),
  priceRecordIds: isTextList,
  contributions: isContributionList,
  ingredientId: orNull(isText),
  meals: isMealRefs,
  fromWeek: isFlag,
  weekQuantity: orNull(isAmount),
};

/** Fields added to the items after their first release (DAT-10). */
export const SHOPPING_ITEM_DEFAULTS = {
  ingredientId: null,
  meals: [],
  fromWeek: false,
  weekQuantity: null,
  aisle: null,
  storeId: null,
  replacement: null,
  priceRecordIds: [],
  contributions: [],
};

/** A store in a backup, its aisle order and who sets it (CRS-21, CRS-27). */
export const STORE_RULES = {
  name: isText,
  aisleOrder: (value) => Array.isArray(value) && value.every(isAisle),
  orderBy: orNull(isOneOf(ORDER_SOURCES)),
};

/** Fields added to the stores after their first release (DAT-10). */
export const STORE_DEFAULTS = { orderBy: null };
