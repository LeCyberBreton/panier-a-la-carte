import { changeRecord, currentTime, newRecord } from "../records.js";

/**
 * Remembers which guided tours were seen or refused on this device (VIS-09).
 * The records are internal: they are not part of a backup, so that following
 * a tour never changes the user's data.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createTourRepository(database, { now = currentTime } = {}) {
  const table = database.table("tours");

  return {
    /**
     * @param {string} id The tour identifier.
     * @returns {Promise<{state: string, version: number}|null>} What is known.
     */
    async get(id) {
      return (await table.get(id)) ?? null;
    },

    /**
     * Remembers what the user did with a tour.
     * @param {string} id The tour identifier.
     * @param {"seen"|"declined"} state What the user did.
     * @param {number} version The version of the tour at that time.
     */
    async remember(id, state, version) {
      const current = await table.get(id);
      if (current?.state === state && current.version === version) {
        return;
      }
      await table.put(
        current
          ? changeRecord(current, { state, version }, now)
          : newRecord({ state, version }, { id, now }),
      );
    },
  };
}
