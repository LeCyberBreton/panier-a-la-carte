import { describe, expect, it } from "vitest";

import { recipeFields } from "../recipes/fixtures.js";
import {
  buildRecipeBackup,
  parseRecipeBackup,
  planRecipeImport,
  recipeBackupFileName,
} from "./recipeBackupFile.js";

const early = "2026-12-01T10:00:00.000Z";
const late = "2026-12-05T10:00:00.000Z";
const record = (id, changes = {}, time = early) => ({
  id,
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...recipeFields(changes),
});
const own = (id) => ({
  id,
  baseId: null,
  name: "Saffron",
  aisle: null,
  unit: "g",
  pieceWeightG: null,
  densityGPerMl: null,
  thresholds: {},
  createdAt: early,
  updatedAt: early,
  deletedAt: null,
});
const line = (ingredientId) => ({
  ingredientId,
  quantity: 1,
  unit: "g",
  optional: false,
});
const DEVICE = {
  recipe: [
    record("r1", { lines: [line("leaf"), line("o1")] }),
    record("r2", { state: "suspended" }),
  ],
  customIngredient: [own("o1"), own("o2"), { ...own("c1"), baseId: "leaf" }],
  shoppingList: [{ id: "l1" }],
  settings: [{ id: "settings" }],
};
const text = (all) => JSON.stringify(buildRecipeBackup(all, late));

describe("the backup of the recipes (3.9)", () => {
  it("holds every recipe and the own ingredients they use, nothing else", () => {
    const file = buildRecipeBackup(DEVICE, late);
    expect(file).toMatchObject({ type: "recipes", exportedAt: late });
    expect(Object.keys(file.tables)).toEqual(["recipe", "customIngredient"]);
    expect(file.tables.recipe.map((r) => r.id)).toEqual(["r1", "r2"]);
    expect(file.tables.customIngredient.map((r) => r.id)).toEqual(["o1"]);
  });

  it("is named after the day, in the language of the interface", () => {
    const day = new Date(2026, 10, 28);
    expect(recipeBackupFileName(day, "fr")).toBe(
      "recettes-sauvegarde-2026-11-28.json.txt",
    );
    expect(recipeBackupFileName(day, "en")).toBe(
      "recipes-backup-2026-11-28.json.txt",
    );
  });

  it("reads its own file back, and refuses a full backup", () => {
    const result = parseRecipeBackup(text(DEVICE));
    expect(result.ok).toBe(true);
    expect(result.backup.tables.recipe).toEqual(DEVICE.recipe);
    const full = JSON.stringify({
      ...buildRecipeBackup(DEVICE, late),
      type: "backup",
    });
    expect(parseRecipeBackup(full).error.code).toBe("wrongType");
    expect(parseRecipeBackup("{").error.code).toBe("notJson");
  });

  it("creates no duplicate when the same file is restored twice (SAV-13)", () => {
    const { backup } = parseRecipeBackup(text(DEVICE));
    expect(planRecipeImport(DEVICE, backup.tables, "merge").isEmpty).toBe(true);
  });

  it("merges by identifier, the most recent winning", () => {
    const newer = record("r1", { title: "New title" }, late);
    const plan = planRecipeImport(
      DEVICE,
      { recipe: [newer, record("r3")], customIngredient: [] },
      "merge",
    );
    expect(plan.summary).toMatchObject({ added: 1, changed: 1, removed: 0 });
    expect(plan.tables.recipe.writes.map((r) => r.id)).toEqual(["r1", "r3"]);
  });

  it("replaces the recipes but never removes an own ingredient (SAV-12)", () => {
    const plan = planRecipeImport(
      DEVICE,
      { recipe: [record("r3")], customIngredient: [] },
      "replace",
    );
    expect(plan.tables.recipe.removals).toEqual(["r1", "r2"]);
    expect(plan.summary.removed).toBe(2);
    expect(plan.tables.customIngredient).toBeUndefined();
  });
});

describe("the recipe backup and the journal (JRN-22)", () => {
  it("never holds the journal", () => {
    const file = buildRecipeBackup(
      { recipe: [], journalEntry: [{ id: "j1", note: "private note" }] },
      early,
    );
    expect(Object.keys(file.tables)).toEqual(["recipe", "customIngredient"]);
    expect(JSON.stringify(file)).not.toContain("private note");
  });
});
