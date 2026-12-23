import { dayOf } from "./dates.js";
import { limitsOf } from "./week.js";

/**
 * What a date of a week holds of its own: a free day takes the limits of
 * Sunday (MEN-04); forced limits replace those of its day (MEN-05).
 * @param {object} week The week.
 * @param {string} date One of its dates.
 * @returns {{free: boolean, limits: object|null}} The settings of the date.
 */
export const dateSettings = (week, date) => ({
  free: false,
  limits: null,
  ...week.days?.[date],
});

/**
 * The time limits of a date: forced, or those of Sunday on a free day, or
 * those of its day of the week.
 * @param {object} dayLimits The limits of each day, from the settings.
 * @param {object} week The week.
 * @param {string} date One of its dates.
 * @returns {{prep: number|null, cook: number|null}} The limits, in minutes.
 */
export function dateLimits(dayLimits, week, date) {
  const own = dateSettings(week, date);
  if (own.limits) {
    return own.limits;
  }
  return limitsOf(dayLimits, own.free ? "sunday" : dayOf(date));
}

/**
 * The time limits of a slot: its own, then those of its date, then those of
 * its day of the week (2.2).
 * @param {object} dayLimits The limits of each day, from the settings.
 * @param {object} week The week.
 * @param {object} slot One of its slots.
 * @returns {{prep: number|null, cook: number|null}} The limits, in minutes.
 */
export const slotLimits = (dayLimits, week, slot) =>
  slot.limits ?? dateLimits(dayLimits, week, slot.date);
