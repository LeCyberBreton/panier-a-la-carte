/** Most steps a tour should have (VIS-04). */
export const MAX_STEPS = 6;

/**
 * Starts a tour at its first step.
 * @param {{steps: object[]}} tour The tour definition.
 * @returns {{tour: object, index: number}} The position in the tour.
 */
export function startTour(tour) {
  return { tour, index: 0 };
}

/**
 * Moves to the next step, and stays on the last one.
 * @param {{tour: {steps: object[]}, index: number}} position The position.
 * @returns {{tour: object, index: number}} The new position.
 */
export function goNext(position) {
  const last = position.tour.steps.length - 1;
  return { ...position, index: Math.min(position.index + 1, last) };
}

/**
 * Moves back to the previous step, and stays on the first one (VIS-02).
 * @param {{tour: object, index: number}} position The position.
 * @returns {{tour: object, index: number}} The new position.
 */
export function goPrevious(position) {
  return { ...position, index: Math.max(position.index - 1, 0) };
}

/**
 * Tells whether the position is on the last step.
 * @param {{tour: {steps: object[]}, index: number}} position The position.
 * @returns {boolean} True on the last step.
 */
export function isLastStep(position) {
  return position.index === position.tour.steps.length - 1;
}

/**
 * Tells whether a tour should be offered by itself. It is not once the user
 * has seen or refused it (VIS-09), unless the tour has changed since (VIS-10).
 * @param {{version: number}|null} record What was remembered about the tour.
 * @param {number} version The current version of the tour.
 * @returns {boolean} True when the offer should be shown.
 */
export function shouldOffer(record, version) {
  return !record || record.version !== version;
}
