import { isMealDate } from "../menus/dates.js";
import { MEALS } from "../recipes/recipeRules.js";
import { BASE_UNITS } from "../shopping/quantity.js";
import { AISLES } from "../shopping/aisles.js";
import { ITEM_STATUSES, LIST_STATES } from "../shopping/states.js";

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

/** A shopping list in a backup (CRS-09), and the week it comes from. */
export const SHOPPING_LIST_RULES = {
  name: isText,
  state: isOneOf(LIST_STATES),
  weekId: orNull(isText),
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
