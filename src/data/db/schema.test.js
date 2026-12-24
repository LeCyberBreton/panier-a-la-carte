import { describe, expect, it } from "vitest";

import { TABLE_RULES } from "../../domain/backup/tableRules.js";
import {
  INTERNAL_TABLES,
  SCHEMA_VERSIONS,
  STORAGE_PREFIX,
  databaseName,
  exportedTableNames,
} from "./schema.js";

describe("schema", () => {
  it("numbers the versions one after the other from 1", () => {
    const numbers = SCHEMA_VERSIONS.map(({ version }) => version);
    expect(numbers).toEqual(numbers.map((_, index) => index + 1));
  });

  it("keys every store by id", () => {
    for (const { stores } of SCHEMA_VERSIONS) {
      for (const definition of Object.values(stores)) {
        expect(definition.split(",")[0]).toBe("id");
      }
    }
  });

  it("never drops a store that an earlier version declared", () => {
    const seen = new Set();
    for (const { stores } of SCHEMA_VERSIONS) {
      for (const name of seen) {
        // Dexie removes a store only when it is declared as null.
        expect(stores[name], name).not.toBeNull();
      }
      Object.keys(stores).forEach((name) => seen.add(name));
    }
  });

  it("exports every store but the internal ones", () => {
    expect(exportedTableNames()).toEqual([
      "settings",
      "shoppingList",
      "shoppingItem",
      "store",
      "aisleMemory",
      "product",
      "priceRecord",
      "recurringItem",
      "customIngredient",
      "customSubstitution",
      "recipe",
      "person",
      "week",
      "checkout",
      "journalEntry",
    ]);
    expect(INTERNAL_TABLES).toEqual([
      "undo",
      "tours",
      "recipeDraft",
      "tick",
      "storePath",
    ]);
    for (const name of INTERNAL_TABLES) {
      expect(exportedTableNames()).not.toContain(name);
    }
  });

  it("describes in the backup rules every store it exports", () => {
    // A store without rules would be lost in a backup, or refused on restore.
    expect(Object.keys(TABLE_RULES).sort()).toEqual(
      exportedTableNames().sort(),
    );
  });

  it("prefixes the database name and tells the environments apart", () => {
    expect(databaseName("production")).toBe(`${STORAGE_PREFIX}production`);
    expect(STORAGE_PREFIX).toBe("pac-");
    const names = ["development", "preproduction", "production"].map(
      databaseName,
    );
    expect(new Set(names).size).toBe(3);
  });
});
