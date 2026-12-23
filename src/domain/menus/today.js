import { localDate } from "./dates.js";

/**
 * The day it is, in local time. A function of its own so that the tests can
 * set the day, which the screens that fold the past days depend on.
 * @returns {string} Today's date.
 */
export const today = () => localDate();
