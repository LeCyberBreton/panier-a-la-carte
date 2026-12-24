import { DAYS, isMealDate } from "../menus/dates.js";
import { COMPLEMENTS } from "../menus/complements.js";
import { MAX_LEFTOVERS } from "../menus/leftovers.js";
import { SLOT_STATES, isLimit } from "../menus/week.js";
import { MEALS } from "../recipes/recipeRules.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isObject = (value) => value !== null && typeof value === "object";

// Limits forced on a date or a slot, or none.
const isForced = (value) =>
  value === undefined ||
  value === null ||
  (isObject(value) && isLimit(value.prep) && isLimit(value.cook));

const isDays = (value) =>
  isObject(value) &&
  Object.entries(value).every(
    ([date, own]) =>
      isMealDate(date) &&
      isObject(own) &&
      typeof own.free === "boolean" &&
      isForced(own.limits),
  );

// The meal whose leftovers a slot eats, by its place among the 28.
const isLeftovers = (value) =>
  value === undefined ||
  value === null ||
  (isObject(value) &&
    Number.isInteger(value.from) &&
    value.from >= 0 &&
    value.from < 28 &&
    typeof value.proposed === "boolean");

// The complements of the balance proposed to a slot (M2).
const isExtras = (value) =>
  value === undefined ||
  (Array.isArray(value) &&
    value.every(
      (extra) =>
        isObject(extra) &&
        Object.hasOwn(COMPLEMENTS, extra.kind) &&
        isText(extra.ingredientId) &&
        typeof extra.quantity === "number" &&
        extra.quantity > 0 &&
        typeof extra.off === "boolean",
    ));

// The recipe cooked with what was at home (DIS), if any.
const isAtHand = (value) =>
  value === undefined || value === null || isText(value);

const isSlot = (slot) =>
  isObject(slot) &&
  isMealDate(slot.date) &&
  MEALS.includes(slot.meal) &&
  Array.isArray(slot.guests) &&
  slot.guests.every(isText) &&
  typeof slot.picnic === "boolean" &&
  SLOT_STATES.includes(slot.state) &&
  typeof slot.freeText === "string" &&
  isForced(slot.limits) &&
  isLeftovers(slot.leftovers) &&
  isExtras(slot.extras) &&
  isAtHand(slot.atHand) &&
  (slot.recipeId === undefined ||
    slot.recipeId === null ||
    isText(slot.recipeId));

/** A week saved before the free days, or before the leftovers, has none. */
export const WEEK_DEFAULTS = {
  days: {},
  seed: 0,
  leftoversWanted: 0,
  copiedFrom: null,
};

/** A week of menus in a backup: its Monday and its 28 slots (2.2). */
export const WEEK_RULES = {
  startDate: isMealDate,
  days: isDays,
  seed: (value) => Number.isInteger(value) && value >= 0,
  copiedFrom: (value) => value === null || isMealDate(value),
  leftoversWanted: (value) =>
    Number.isInteger(value) && value >= 0 && value <= MAX_LEFTOVERS,
  slots: (value) =>
    Array.isArray(value) && value.length === 28 && value.every(isSlot),
};

/**
 * Time limits of some days of the week, as the settings keep them (MEN-01).
 * @param {unknown} value The limits, or null when none was set.
 * @returns {boolean} Whether they can be kept.
 */
export const isDayLimits = (value) =>
  value === null ||
  (isObject(value) &&
    Object.entries(value).every(
      ([day, limits]) =>
        DAYS.includes(day) &&
        isObject(limits) &&
        isLimit(limits.prep) &&
        isLimit(limits.cook),
    ));
