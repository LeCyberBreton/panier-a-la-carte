import { describe, expect, it } from "vitest";

import { recipeFields } from "../recipes/fixtures.js";
import { buildBackup } from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";

const time = "2026-12-07T10:00:00.000Z";
const record = (changes = {}) => ({
  id: "r1",
  ...recipeFields(changes),
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
});
const read = (...records) =>
  parseBackup(JSON.stringify(buildBackup({ recipe: records }, time)));

describe("the recipes in a backup (SAV-02)", () => {
  it("restores them, suspended ones and their lines included", () => {
    const suspended = record({ state: "suspended" });
    const result = read(record(), { ...suspended, id: "r2" });
    expect(result.ok).toBe(true);
    expect(result.backup.tables.recipe).toEqual([
      record(),
      { ...suspended, id: "r2" },
    ]);
  });

  it("points at a recipe that is not valid", () => {
    const cases = [
      { title: "" },
      { servings: "4" },
      {
        lines: [
          { ingredientId: "leaf", quantity: -1, unit: "g", optional: false },
        ],
      },
      { seasons: ["monsoon"] },
    ];
    for (const change of cases) {
      const result = read(record(change));
      expect(result.ok, JSON.stringify(change)).toBe(false);
      expect(result.error.detail).toMatch(/^tables\.recipe\[0\]\./);
    }
  });
});
