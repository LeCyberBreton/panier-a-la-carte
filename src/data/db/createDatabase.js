import Dexie from "dexie";

import { SCHEMA_VERSIONS } from "./schema.js";

/**
 * Declares the database with all its versions. Nothing is opened yet.
 * @param {string} name Database name, see databaseName.
 * @param {object} [options] Dexie options, such as a fake IndexedDB in tests.
 * @param {typeof SCHEMA_VERSIONS} [versions] Replaced in migration tests.
 * @returns {Dexie} The database.
 */
export function createDatabase(name, options = {}, versions = SCHEMA_VERSIONS) {
  const database = new Dexie(name, options);
  for (const { version, stores, upgrade } of versions) {
    const declared = database.version(version).stores(stores);
    if (upgrade) {
      declared.upgrade(upgrade);
    }
  }
  return database;
}
