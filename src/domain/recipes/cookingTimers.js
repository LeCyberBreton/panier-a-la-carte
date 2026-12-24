const SECOND = 1000;
const MINUTE = 60 * SECOND;

/**
 * A kitchen timer. It holds the time it ends at, not the time left: it stays
 * right when the phone puts the page to sleep.
 * @typedef {{step: number, seconds: number, endsAt: number}} Timer The step
 *   that asks for it, from 1, how long it lasts, and its end in milliseconds.
 */

const isSame = (one, other) =>
  one.step === other.step && one.seconds === other.seconds;

/**
 * Starts a timer, or starts it again: a step has one for each of its times.
 * @param {Timer[]} timers The timers.
 * @param {{step: number, seconds: number}} wanted The step and its time.
 * @param {number} now In milliseconds.
 * @returns {Timer[]} The timers, the first to end first.
 */
export function startTimer(timers, { step, seconds }, now) {
  const started = { step, seconds, endsAt: now + seconds * SECOND };
  return [...stopTimer(timers, started), started].sort(
    (one, other) => one.endsAt - other.endsAt,
  );
}

/** Takes a timer out. */
export const stopTimer = (timers, timer) =>
  timers.filter((other) => !isSame(other, timer));

/**
 * Gives a timer more time: from its end, or from now once it is over.
 * @param {Timer[]} timers The timers.
 * @param {Timer} timer The one to change.
 * @param {number} minutes How many more.
 * @param {number} now In milliseconds.
 * @returns {Timer[]} The timers, the first to end first.
 */
export function extendTimer(timers, timer, minutes, now) {
  const endsAt = Math.max(timer.endsAt, now) + minutes * MINUTE;
  return [...stopTimer(timers, timer), { ...timer, endsAt }].sort(
    (one, other) => one.endsAt - other.endsAt,
  );
}

/** @returns {Timer|null} The timer that is over for the longest, if any. */
export const overTimer = (timers, now) =>
  timers.find(({ endsAt }) => endsAt <= now) ?? null;

/** @returns {number} For how many whole minutes a timer has been over. */
export const minutesOver = ({ endsAt }, now) =>
  Math.max(0, Math.floor((now - endsAt) / MINUTE));

const two = (value) => String(value).padStart(2, "0");

/**
 * What is left of a timer, as on a kitchen clock.
 * @param {Timer} timer The timer.
 * @param {number} now In milliseconds.
 * @returns {string} "4:05", or "1:04:05" from an hour.
 */
export function timeLeft({ endsAt }, now) {
  const left = Math.max(0, Math.ceil((endsAt - now) / SECOND));
  const hours = Math.floor(left / 3600);
  const minutes = Math.floor(left / 60) % 60;
  const seconds = two(left % 60);
  return hours > 0
    ? `${hours}:${two(minutes)}:${seconds}`
    : `${minutes}:${seconds}`;
}
