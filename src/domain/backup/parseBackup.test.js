import { describe, expect, it } from "vitest";

import {
  BACKUP_VERSION,
  MAX_BACKUP_BYTES,
  buildBackup,
} from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";

const time = "2026-12-01T10:00:00.000Z";
const setting = (extra = {}) => ({
  id: "settings",
  language: "fr",
  priceThreshold: 1,
  recipeBackupAt: null,
  recipeReminder: true,
  suspendedProjectRecipes: [],
  householdBudget: null,
  dayLimits: null,
  pantry: null,
  backdrop: "subtle",
  checkoutTolerance: 100,
  landmarks: true,
  skippedMeals: [],
  priceEntry: true,
  openFolds: [],
  fridgeFoods: [],
  fridgePeople: null,
  cheeseInMenus: true,
  skippedCheeses: [],
  cookingAwake: true,
  cookingAloud: false,
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...extra,
});
const empty = {
  settings: [],
  shoppingList: [],
  shoppingItem: [],
  store: [],
  aisleMemory: [],
  product: [],
  priceRecord: [],
  recurringItem: [],
  customIngredient: [],
  customSubstitution: [],
  recipe: [],
  person: [],
  week: [],
  checkout: [],
  journalEntry: [],
};
const file = (changes = {}) => ({
  ...buildBackup({ settings: [setting()] }, time),
  ...changes,
});
// A file that leaves the journal out does not read it (J3).
const noJournal = Object.fromEntries(
  Object.entries(empty).filter(([name]) => name !== "journalEntry"),
);
const parse = (value) => parseBackup(JSON.stringify(value));
const refusal = (value) => parse(value).error;

describe("parseBackup", () => {
  it("reads a file that the application wrote", () => {
    const tables = { ...empty, settings: [setting()] };
    const result = parseBackup(JSON.stringify(buildBackup(tables, time)));
    expect(result).toEqual({ ok: true, backup: { exportedAt: time, tables } });
  });

  it("reads a file that starts with a byte order mark", () => {
    const text = String.fromCharCode(0xfeff) + JSON.stringify(file());
    expect(parseBackup(text).ok).toBe(true);
  });

  it("ignores unknown fields and unknown tables (JSN-13)", () => {
    const result = parse(
      file({
        extra: 1,
        tables: {
          settings: [setting({ unknown: "x" })],
          future: [{ id: "a" }],
        },
      }),
    );
    expect(result.backup.tables).toEqual({
      ...noJournal,
      settings: [setting()],
    });
  });

  it("treats a missing table as empty", () => {
    expect(parse(file({ tables: {} })).backup.tables).toEqual(noJournal);
    expect(parse({ ...file(), tables: undefined }).backup.tables).toEqual(
      noJournal,
    );
  });

  it("fills the settings added since an older file (DAT-10)", () => {
    const {
      recipeBackupAt,
      recipeReminder,
      suspendedProjectRecipes,
      backdrop,
      skippedMeals,
      cheeseInMenus,
      skippedCheeses,
      ...older
    } = setting();
    const result = parse(file({ tables: { settings: [older] } }));
    expect(result.backup.tables.settings[0]).toEqual(setting());
    expect([
      recipeBackupAt,
      recipeReminder,
      suspendedProjectRecipes,
      backdrop,
      skippedMeals,
      cheeseInMenus,
      skippedCheeses,
    ]).toEqual([null, true, [], "subtle", [], true, []]);
  });

  it("reads the cheeses unticked, and refuses unknown ones (MEN-35)", () => {
    const read = (skippedCheeses) =>
      parse(file({ tables: { settings: [setting({ skippedCheeses })] } }));
    expect(read(["goat"]).ok).toBe(true);
    expect(read(["moon"]).ok).toBe(false);
  });

  it("reads the meals skipped, and refuses unknown ones (MEN-32)", () => {
    const read = (skippedMeals) =>
      parse(file({ tables: { settings: [setting({ skippedMeals })] } }));
    expect(read(["snack"]).backup.tables.settings[0].skippedMeals).toEqual([
      "snack",
    ]);
    expect(read(["brunch"]).ok).toBe(false);
  });

  it("accepts a deleted record", () => {
    const deleted = setting({ deletedAt: time });
    expect(parse(file({ tables: { settings: [deleted] } })).ok).toBe(true);
  });
});

describe("parseBackup refusals", () => {
  it("refuses text that is not JSON", () => {
    expect(parseBackup("not json").error).toEqual({ code: "notJson" });
    expect(parseBackup("").error).toEqual({ code: "notJson" });
  });

  it("refuses more than 20 MB, measured in bytes (JSN-10)", () => {
    const tooLarge = "x".repeat(MAX_BACKUP_BYTES + 1);
    expect(parseBackup(tooLarge).error).toEqual({ code: "tooLarge" });
    // Two bytes each: under the limit in characters, over it in bytes.
    const accents = "é".repeat(MAX_BACKUP_BYTES / 2 + 1);
    expect(parseBackup(accents).error).toEqual({ code: "tooLarge" });
  });

  it("refuses a file made by something else", () => {
    expect(refusal(file({ format: "other" }))).toEqual({ code: "wrongFormat" });
    expect(parseBackup("[]").error).toEqual({ code: "wrongFormat" });
    expect(parseBackup("null").error).toEqual({ code: "wrongFormat" });
  });

  it("names the type of a file that cannot be restored here", () => {
    expect(refusal(file({ type: "shopping-list" }))).toEqual({
      code: "wrongType",
      detail: "shopping-list",
    });
  });

  it("asks for an update when the file is newer than the application", () => {
    const error = refusal(file({ version: BACKUP_VERSION + 1 }));
    expect(error).toEqual({ code: "newerVersion" });
  });

  it("refuses a version that is not a whole number from 1", () => {
    for (const version of [0, -1, 1.5, "1", null]) {
      expect(refusal(file({ version }))).toEqual({
        code: "invalidStructure",
        detail: "version",
      });
    }
  });

  it("refuses an export date that is not a date", () => {
    expect(refusal(file({ exportedAt: "yesterday" })).detail).toBe(
      "exportedAt",
    );
  });

  it("points at the damaged place in a table", () => {
    const cases = [
      [{ settings: {} }, "tables.settings"],
      [{ settings: [null] }, "tables.settings[0]"],
      [{ settings: [setting({ id: "" })] }, "tables.settings[0].id"],
      [{ settings: [setting({ language: 3 })] }, "tables.settings[0].language"],
      [
        { settings: [setting({ updatedAt: "no" })] },
        "tables.settings[0].updatedAt",
      ],
      [
        { settings: [setting({ deletedAt: undefined })] },
        "tables.settings[0].deletedAt",
      ],
      [{ settings: [setting(), setting()] }, "tables.settings[1].id"],
    ];
    for (const [tables, detail] of cases) {
      expect(refusal(file({ tables })), detail).toEqual({
        code: "invalidStructure",
        detail,
      });
    }
  });
});
