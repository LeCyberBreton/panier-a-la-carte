import { MEALS } from "../recipes/recipeRules.js";
import { DAYS, mondayOf, weekDates } from "./dates.js";

// What a slot holds (2.2): to fill, no meal, a recipe proposed by the
// generation, one locked against it (MEN-21), or the leftovers of a meal
// before it (MEN-24).
export const SLOT_STATES = [
  "toFill",
  "noMeal",
  "proposed",
  "locked",
  "leftovers",
];

// Initial time limits, in minutes; null is "no limit" (MEN-01, MEN-02).
export const DEFAULT_DAY_LIMITS = Object.fromEntries(
  DAYS.map((day) => [
    day,
    day === "sunday" ? { prep: 60, cook: null } : { prep: 20, cook: 60 },
  ]),
);

/** @returns {boolean} Whether a limit is minutes above 0, or no limit. */
export const isLimit = (value) =>
  value === null || (Number.isInteger(value) && value > 0);

/**
 * The 28 slots of a week, each with the members of the household: guests
 * are added slot by slot (2.2).
 * @param {string} monday The first day.
 * @param {string[]} memberIds The members of the household.
 * @returns {object[]} The slots, day after day, meal after meal.
 */
export function newSlots(monday, memberIds) {
  return weekDates(monday).flatMap((date) =>
    MEALS.map((meal) => ({
      date,
      meal,
      guests: [...memberIds],
      picnic: false,
      state: "toFill",
      freeText: "",
      limits: null,
      recipeId: null,
      leftovers: null,
      extras: [],
    })),
  );
}

/**
 * The time limits of a day of the week, the initial ones where none was set.
 * @param {object|undefined} saved The limits kept in the settings.
 * @param {string} day A day of DAYS.
 * @returns {{prep: number|null, cook: number|null}} The limits.
 */
export const limitsOf = (saved, day) => saved?.[day] ?? DEFAULT_DAY_LIMITS[day];

/**
 * Where a meal of a date lies among the 28 slots of its week, from Monday,
 * meal after meal: the way from a recipe to a meal (RCT, "Ajouter au menu").
 * @param {string} date The date, ISO 8601.
 * @param {string} meal One of MEALS.
 * @returns {{monday: string, index: number}} The week and the slot.
 */
export function slotOf(date, meal) {
  const monday = mondayOf(date);
  const day = weekDates(monday).indexOf(date);
  return { monday, index: day * MEALS.length + MEALS.indexOf(meal) };
}
