/** The six FODMAP sub-groups, in the order they are shown (2.6). */
export const SUBGROUPS = [
  "fructose",
  "lactose",
  "sorbitol",
  "mannitol",
  "fructans",
  "gos",
];

/**
 * Reads a limit typed by the user, with a comma or a point. Zero is allowed:
 * every quantity then goes over the limit.
 * @param {string} text What the user typed.
 * @returns {number|null} The limit in grams, or null when it is not a number
 *   from zero.
 */
export function parseLimit(text) {
  const trimmed = text.trim().replace(",", ".");
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(trimmed)) {
    return null;
  }
  return Math.round(Number(trimmed) * 1000) / 1000;
}

/**
 * Tells whether a value is a limit the user may keep for a sub-group: a
 * quantity from zero, or the mark that there is no limit.
 * @param {unknown} value The value to check.
 * @returns {boolean} True for `{limitG: number}` or `{free: true}`.
 */
export function isLimitValue(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }
  if (value.free === true) {
    return Object.keys(value).length === 1;
  }
  return (
    Object.keys(value).length === 1 &&
    Number.isFinite(value.limitG) &&
    value.limitG >= 0
  );
}

/**
 * Tells whether a value maps some sub-groups to limits.
 * @param {unknown} value The value to check.
 * @returns {boolean} True for an object whose keys are sub-groups.
 */
export function isLimitMap(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([group, limit]) => SUBGROUPS.includes(group) && isLimitValue(limit),
    )
  );
}
