/** A file made more than this long after "now" comes from a clock ahead. */
const TOLERANCE_MS = 5 * 60 * 1000;

/**
 * Tells whether the phone that made a file has a clock ahead of this one: a
 * merge goes by the dates of the changes (JSN-23).
 * @param {string} exportedAt When the file was made, ISO 8601.
 * @param {Date} now This phone's time.
 * @returns {boolean} True when the file seems to come from the future.
 */
export function isClockAhead(exportedAt, now) {
  return Date.parse(exportedAt) - now.getTime() > TOLERANCE_MS;
}
