import { SUBGROUPS, isLimitValue } from "../../domain/ingredients/subgroups.js";
import { currentTime, newRecord } from "../records.js";
import { recordChanges, visibleRecords } from "./recordTable.js";

// A correction has the fields of an own ingredient, empty, so that both are
// read the same way from a backup.
const NO_OWN_FIELDS = {
  name: null,
  aisle: null,
  unit: null,
  pieceWeightG: null,
  densityGPerMl: null,
  category: null,
  cheeseTypes: [],
};

// The newest record that corrects a catalogue ingredient, deleted ones too.
async function correctionOf(table, baseId) {
  const records = await table.where("baseId").equals(baseId).toArray();
  return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
}

// The record that holds the limits of an ingredient, if there is one yet.
const recordOf = (table, entry) =>
  entry.origin === "own"
    ? table.get(entry.customId)
    : correctionOf(table, entry.id);

async function putLimit(table, now, entry, subgroup, value) {
  checkLimit(subgroup, value);
  const record = await recordOf(table, entry);
  if (!record) {
    const fields = {
      ...NO_OWN_FIELDS,
      baseId: entry.id,
      thresholds: { [subgroup]: value },
    };
    await table.add(newRecord(fields, { now }));
    return;
  }
  const thresholds = { ...record.thresholds, [subgroup]: value };
  // A correction that was removed comes back with the new limit.
  await table.put({ ...record, thresholds, deletedAt: null, updatedAt: now() });
}

async function dropLimit(table, now, entry, subgroup) {
  const record = entry.customId && (await table.get(entry.customId));
  if (!record || !(subgroup in record.thresholds)) {
    return;
  }
  const kept = Object.entries(record.thresholds).filter(
    ([group]) => group !== subgroup,
  );
  // A correction without any limit left says nothing: it is removed.
  const emptied = entry.origin === "catalogue" && kept.length === 0;
  await table.put({
    ...record,
    thresholds: Object.fromEntries(kept),
    deletedAt: emptied ? now() : record.deletedAt,
    updatedAt: now(),
  });
}

async function addOwn(table, now, input) {
  const record = newRecord(
    {
      baseId: null,
      name: input.name,
      aisle: input.aisle,
      unit: input.unit,
      pieceWeightG: input.pieceWeightG ?? null,
      densityGPerMl: input.densityGPerMl ?? null,
      category: input.category ?? null,
      cheeseTypes: input.cheeseTypes ?? [],
      thresholds: {},
    },
    { now },
  );
  await table.add(record);
  return record;
}

function checkLimit(subgroup, value) {
  if (!SUBGROUPS.includes(subgroup) || !isLimitValue(value)) {
    throw new TypeError(`Not a limit for a sub-group: ${subgroup}`);
  }
}

/**
 * Reads and writes the user's own ingredients and their corrections of the
 * catalogue's limits (CAT-03, CAT-04). Both are kept in one store, apart from
 * the catalogue, so that an update of the catalogue loses nothing (CAT-07).
 * @param {import("dexie").Dexie} database An open database.
 * @param {{now?: () => string}} [options] Clock, replaced in tests.
 */
export function createCustomIngredientRepository(
  database,
  { now = currentTime } = {},
) {
  const table = database.table("customIngredient");
  const { change, remove, restore } = recordChanges(database, table, now);
  const inTransaction = (work) => database.transaction("rw", table, work);

  return {
    /** @returns {Promise<object[]>} The records that are not deleted. */
    all: async () => visibleRecords(await table.toArray()),

    /**
     * Adds an ingredient of the user's own: without any limit, so unevaluated.
     * @returns {Promise<object>} The new record.
     */
    createOwn: (input) => addOwn(table, now, input),

    /**
     * Sets the limit of a sub-group, for an ingredient of the user's or as a
     * correction of the catalogue's.
     * @param {{origin: string, id: string, customId: string|null}} entry The
     *   ingredient, as the screen shows it.
     * @param {string} subgroup The sub-group.
     * @param {{limitG: number}|{free: true}} value The new limit.
     */
    setLimit: (entry, subgroup, value) =>
      inTransaction(() => putLimit(table, now, entry, subgroup, value)),

    /** Goes back to the catalogue's limit of a sub-group. */
    resetLimit: (entry, subgroup) =>
      inTransaction(() => dropLimit(table, now, entry, subgroup)),

    /** Changes the fields, such as the category (CAT-08), of an ingredient of the user's own. */
    updateOwn: (id, fields) => change(id, () => fields),
    remove,
    restore,
  };
}
