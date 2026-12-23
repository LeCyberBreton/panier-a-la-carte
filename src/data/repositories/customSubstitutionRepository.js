import { isRole } from "../../domain/substitutions/roles.js";
import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

function check({ fromId, toId, ratio, role }) {
  const valid =
    fromId &&
    toId &&
    fromId !== toId &&
    Number.isFinite(ratio) &&
    ratio > 0 &&
    isRole(role);
  if (!valid) {
    throw new TypeError("Not a substitution");
  }
}

/**
 * Reads and writes the user's own substitutions (SUB-04). They are kept apart
 * from the catalogue's, so that an update of the catalogue loses nothing.
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createCustomSubstitutionRepository(
  database,
  { now = currentTime } = {},
) {
  const table = database.table("customSubstitution");
  const { change, remove, restore } = recordChanges(database, table, now);

  return {
    /** @returns {Promise<object[]>} The substitutions that are not deleted. */
    all: async () => visibleRecords(await table.toArray()),

    /**
     * Adds a replacement of an ingredient by another.
     * @param {{fromId: string, toId: string, ratio: number, role: string,
     *   note?: string}} input The ingredients, the grams of replacement for
     *   one gram replaced, its role and an optional note.
     * @returns {Promise<object>} The new record.
     */
    create: async (input) => {
      check(input);
      const { fromId, toId, ratio, role } = input;
      const note = input.note?.trim() || null;
      const record = newRecord({ fromId, toId, ratio, role, note }, { now });
      await table.add(record);
      return record;
    },

    /** Changes the ratio, the role or the note of a substitution. */
    update: (id, fields) =>
      change(id, (record) => {
        check({ ...record, ...fields });
        return "note" in fields
          ? { ...fields, note: fields.note?.trim() || null }
          : fields;
      }),
    remove,
    restore,
  };
}
