import { criteriaOf } from "../../domain/household/criteria.js";
import {
  DEFAULT_COEFFICIENT,
  newPerson,
} from "../../domain/household/people.js";
import { currentTime, newRecord } from "../records.js";
import { landmarkChanges } from "./personLandmarks.js";
import { symptomChanges } from "./personSymptoms.js";
import { changesFrom, recordChanges, visibleRecords } from "./recordTable.js";

/**
 * The first people of a household, all at once (A14): nobody is added when
 * some are already there, so that two taps make one household.
 */
const firstPeople = (database, table, now, choices) =>
  database.transaction("rw", table, async () => {
    const already = visibleRecords(await table.toArray());
    if (already.length > 0) {
      return already;
    }
    const people = choices.map(({ allergens, ...choice }) =>
      newRecord({ ...newPerson(choice), allergens: [...allergens] }, { now }),
    );
    await table.bulkAdd(people);
    return people;
  });

/**
 * Reads and writes the people of the household and their guests (FOY-01 to
 * FOY-05). Only what the portions need is kept: a name, an age band, a
 * coefficient and a kind.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createPersonRepository(database, { now = currentTime } = {}) {
  const table = database.table("person");
  const { change, remove, restore } = recordChanges(database, table, now);

  return {
    /** @returns {Promise<object[]>} The people, oldest first. */
    all: async () => visibleRecords(await table.toArray()),

    /** @returns {Promise<object>} The new person (FOY-05). */
    async create(choices) {
      const record = newRecord(newPerson(choices), { now });
      await table.add(record);
      return record;
    },

    createFirst: (choices) => firstPeople(database, table, now, choices),

    rename: (id, name) => change(id, () => ({ name: name.trim() })),
    setKind: (id, kind) => change(id, () => ({ kind })),
    /** A new age band proposes its portion again; it can be changed after. */
    setAgeBand: (id, ageBand) =>
      change(id, () => ({
        ageBand,
        coefficient: DEFAULT_COEFFICIENT[ageBand],
      })),
    setCoefficient: (id, coefficient) => change(id, () => ({ coefficient })),
    /** Changes what a person takes or avoids (FOY-10 to FOY-17). */
    setCriteria: (id, changes) =>
      change(id, (person) => criteriaOf(changesFrom(changes, person))),
    ...symptomChanges(change),
    ...landmarkChanges(change),
    /** @returns {Promise<object|null>} One person, unless removed. */
    async get(id) {
      const record = await table.get(id);
      return record && !record.deletedAt ? record : null;
    },
    remove,
    restore,
  };
}
