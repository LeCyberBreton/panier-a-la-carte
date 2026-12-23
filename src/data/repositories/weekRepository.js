import { dateSettings } from "../../domain/menus/limits.js";
import { copyWeek } from "../../domain/menus/copyWeek.js";
import { newSeed } from "../../domain/menus/random.js";
import { newSlots } from "../../domain/menus/week.js";
import { currentTime, newRecord } from "../records.js";
import { changesFrom, recordChanges, visibleRecords } from "./recordTable.js";

// The changes to a date or a slot of a week.
function weekChanges(change) {
  return {
    /**
     * Changes what a date holds of its own: a free day, or forced limits
     * (MEN-04, MEN-05).
     */
    setDate: (weekId, date, changes) =>
      change(weekId, (week) => {
        const saved = dateSettings(week, date);
        const changed = { ...saved, ...changesFrom(changes, saved) };
        return { days: { ...week.days, [date]: changed } };
      }),

    /**
     * Keeps the slots of a generated week, and the seed that gave them.
     * @param {string} weekId The week.
     * @param {object[]} slots Its 28 slots.
     * @param {number} seed The seed of the generation.
     */
    setSlots: (weekId, slots, seed) => change(weekId, () => ({ slots, seed })),

    /** Keeps the slots and the seed made from the week as it is saved. */
    fillSlots: (weekId, fill) => change(weekId, fill),

    /** Sets how many meals of leftovers the generation proposes (MEN-24). */
    setLeftoversWanted: (weekId, leftoversWanted) =>
      change(weekId, () => ({ leftoversWanted })),

    /** Changes one slot of a week, by its place among the 28. */
    setSlot: (weekId, index, changes) =>
      change(weekId, (week) => ({
        slots: week.slots.map((slot, place) =>
          place === index ? { ...slot, ...changesFrom(changes, slot) } : slot,
        ),
      })),
  };
}

// The week of a Monday, if any.
async function forMonday(table, monday) {
  const found = await table.where("startDate").equals(monday).toArray();
  return visibleRecords(found)[0] ?? null;
}

// The week of a Monday: the one already there, or the one made for it. All at
// once, so that two taps make one week.
const weekOf = (database, monday, now, make) =>
  database.transaction("rw", "week", async () => {
    const table = database.table("week");
    const found = await forMonday(table, monday);
    const fields = found ? null : await make(table);
    if (!fields) {
      return found;
    }
    const record = newRecord({ ...fields, seed: newSeed() }, { now });
    await table.add(record);
    return record;
  });

// Every week, the earliest first (J6).
const weekReads = (table) => ({
  async all() {
    return visibleRecords(await table.toArray()).sort((a, b) =>
      a.startDate.localeCompare(b.startDate),
    );
  },
});

// The weeks before a Monday, and the copy of one of them (MEN-26).
function weekCopies(database, table, now) {
  return {
    /**
     * The weeks before a Monday, the latest first (MEN-26).
     * @param {string} monday The Monday.
     * @param {number} [count] How many at most.
     * @returns {Promise<object[]>} The weeks.
     */
    async before(monday, count = 12) {
      const found = await table.where("startDate").below(monday).toArray();
      return visibleRecords(found)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))
        .slice(0, count);
    },

    /**
     * Prepares a week as a copy of another (MEN-26), with a new seed.
     * @param {string} sourceId The week to copy.
     * @param {string} monday The Monday of the copy.
     * @returns {Promise<object>} The new week, or the one already there.
     */
    copy: (sourceId, monday) =>
      weekOf(database, monday, now, async (weeks) => {
        const source = await weeks.get(sourceId);
        return source && copyWeek(source, monday);
      }),
  };
}

/**
 * Reads and writes the weeks of menus, each with its 28 slots (2.2). A slot
 * is kept in its week, which a merge treats as a whole, like the lines of a
 * recipe.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createWeekRepository(database, { now = currentTime } = {}) {
  const table = database.table("week");
  const { change } = recordChanges(database, table, now);

  return {
    /** @returns {Promise<object|null>} The week that starts on a Monday. */
    forMonday: (monday) => forMonday(table, monday),

    /**
     * Prepares a week with the members of the household at every meal.
     * @param {string} monday Its first day.
     * @param {string[]} memberIds The members of the household.
     * @returns {Promise<object>} The new week.
     */
    create: (monday, memberIds) =>
      weekOf(database, monday, now, () => ({
        startDate: monday,
        days: {},
        leftoversWanted: 0,
        copiedFrom: null,
        slots: newSlots(monday, memberIds),
      })),

    ...weekReads(table),
    ...weekCopies(database, table, now),
    ...weekChanges(change),
  };
}
