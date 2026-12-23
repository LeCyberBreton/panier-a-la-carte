// How far the time given may be ahead of the clock. Beyond, the clock of the
// device was set back, and is followed.
const MAX_AHEAD_MS = 60_000;

let lastTime = 0;

/**
 * The current time, always later than the one given before: the records made
 * in the same millisecond keep the order they were made in.
 * @returns {string} The time, ISO 8601, with its time zone (UTC).
 */
export function currentTime() {
  const clock = Date.now();
  const ahead = lastTime - clock;
  lastTime = ahead >= 0 && ahead < MAX_AHEAD_MS ? lastTime + 1 : clock;
  return new Date(lastTime).toISOString();
}

/** @returns {string} A new universally unique identifier. */
export function randomId() {
  return globalThis.crypto.randomUUID();
}

/**
 * Creates a record with the fields every stored item carries.
 * @param {object} fields The fields of the item itself.
 * @param {{id?: string, now?: () => string}} [options] Test and singleton hooks.
 * @returns {object} The new record.
 */
export function newRecord(fields, { id = randomId(), now = currentTime } = {}) {
  const time = now();
  return { ...fields, id, createdAt: time, updatedAt: time, deletedAt: null };
}

/**
 * Applies changes to a record and refreshes its update date.
 * @param {object} record The record to change.
 * @param {object} changes The fields to change.
 * @param {() => string} [now] Clock.
 * @returns {object} The changed copy.
 */
export function changeRecord(record, changes, now = currentTime) {
  return { ...record, ...changes, updatedAt: now() };
}

/**
 * Marks a record as deleted. It stays stored so that a merge can tell a deleted
 * item from one that was never there.
 * @param {object} record The record to delete.
 * @param {() => string} [now] Clock.
 * @returns {object} The deleted copy.
 */
export function deleteRecord(record, now = currentTime) {
  const time = now();
  return { ...record, updatedAt: time, deletedAt: time };
}
