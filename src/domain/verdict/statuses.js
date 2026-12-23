/** What a person can do with a sub-group, from the freest to the strictest. */
export const STATUSES = ["tolerated", "moderate", "limited"];

/** How many times the limit a "moderate" sub-group may reach (S08). */
export const DEFAULT_MODERATE_FACTOR = 2;

/**
 * The most that the sum of the ratios of a sub-group may reach for a person.
 * @param {"tolerated"|"moderate"|"limited"} status What the person does with
 *   the sub-group.
 * @param {number} [moderateFactor] The multiple of the limit that "moderate"
 *   allows.
 * @returns {number|null} 1 when limited, the factor when moderate, null when
 *   tolerated: nothing is limited then.
 */
export function ceilingFor(status, moderateFactor = DEFAULT_MODERATE_FACTOR) {
  if (status === "limited") {
    return 1;
  }
  return status === "moderate" ? moderateFactor : null;
}
