// The day after, a recipe starts from its beginning.
const KEPT_FOR = 12 * 3600 * 1000;

/** A recipe about to be cooked: 0 is what to take out, 1 the first step. */
export const NEW_SESSION = { step: 0, timers: [] };

const isTimer = (timer) =>
  Number.isInteger(timer?.step) &&
  Number.isFinite(timer.seconds) &&
  Number.isFinite(timer.endsAt);

/**
 * Where the cook was, from what was kept: the phone may have closed the page.
 * @param {string|null} text What writeSession gave.
 * @param {{steps: string, count: number, now: number}} current The steps of
 *   the recipe today, how many there are, and the time in milliseconds.
 * @returns {{step: number, timers: object[]}} The session, a new one when
 *   nothing usable was kept, or when the steps have changed since.
 */
export function readSession(text, { steps, count, now }) {
  let kept;
  try {
    kept = JSON.parse(text);
  } catch {
    return NEW_SESSION;
  }
  const usable =
    kept?.steps === steps &&
    now - kept.savedAt < KEPT_FOR &&
    Number.isInteger(kept.step) &&
    kept.step >= 0 &&
    kept.step <= count &&
    Array.isArray(kept.timers) &&
    kept.timers.every(isTimer);
  return usable ? { step: kept.step, timers: kept.timers } : NEW_SESSION;
}

/** The text to keep for a session; see readSession. */
export const writeSession = ({ step, timers }, { steps, now }) =>
  JSON.stringify({ step, timers, steps, savedAt: now });
