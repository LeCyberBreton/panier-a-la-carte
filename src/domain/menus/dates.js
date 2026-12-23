// Meal dates are "YYYY-MM-DD", with no time zone (DAT-03): the arithmetic is
// done at noon UTC, far from any change of hour.
const atNoon = (iso) => new Date(`${iso}T12:00:00Z`);
const isoOf = (date) => date.toISOString().slice(0, 10);

/** The days of a week, from Monday (S09). */
export const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

/**
 * @param {Date} [now] The moment, in the local time of the device.
 * @returns {string} Its local date.
 */
export function localDate(now = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** @returns {string} The date some days after another, or before. */
export const addDays = (iso, days) =>
  isoOf(new Date(atNoon(iso).getTime() + days * 86400000));

/** @returns {string} The day of the week of a date, as in DAYS. */
export const dayOf = (iso) => DAYS[(atNoon(iso).getUTCDay() + 6) % 7];

/** @returns {string} The Monday of the week of a date. */
export const mondayOf = (iso) => addDays(iso, -DAYS.indexOf(dayOf(iso)));

/** @returns {string[]} The 7 dates of the week that starts on a Monday. */
export const weekDates = (monday) =>
  DAYS.map((_day, index) => addDays(monday, index));

/** @returns {boolean} Whether a value is a meal date. */
export const isMealDate = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  isoOf(atNoon(value)) === value;
