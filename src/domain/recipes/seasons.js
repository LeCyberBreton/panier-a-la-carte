import { SEASONS } from "./recipeRules.js";

// The season of each month, January first (2.8).
const BY_MONTH = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];

/**
 * The season of a day: March to May is spring, June to August summer,
 * September to November autumn, December to February winter (2.8).
 * @param {string} date A day, "YYYY-MM-DD" (DAT-03).
 * @returns {string} One of SEASONS.
 */
export function seasonOf(date) {
  const month = Number(date.slice(5, 7));
  return SEASONS[BY_MONTH[month - 1]];
}

/**
 * The day of a local date, as meals are dated (DAT-03).
 * @param {Date} now A moment.
 * @returns {string} "YYYY-MM-DD" in the device's time zone.
 */
export function localDay(now) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
