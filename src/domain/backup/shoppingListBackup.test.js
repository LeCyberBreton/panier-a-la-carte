import { describe, expect, it } from "vitest";

import { buildBackup } from "./backupFormat.js";
import { parseBackup } from "./parseBackup.js";

const time = "2026-12-07T10:00:00.000Z";
const list = (extra) => ({
  id: "list",
  name: "Week",
  state: "open",
  createdAt: time,
  updatedAt: time,
  deletedAt: null,
  ...extra,
});
const salt = {
  label: "salt",
  quantity: 5,
  unit: "g",
  aisle: "savoury",
  ingredientId: "salt",
  meals: [{ date: "2026-12-08", meal: "lunch" }],
};
const read = (record) =>
  parseBackup(
    JSON.stringify(buildBackup({ settings: [], shoppingList: [record] }, time)),
  );

describe("a shopping list in a backup", () => {
  it("keeps the first day that counts and the foods at home", () => {
    const made = list({ weekId: "w", mealsFrom: "2026-12-08", atHome: [salt] });
    expect(read(made).backup.tables.shoppingList).toEqual([made]);
  });

  it("reads a list made before they were kept (DAT-10)", () => {
    expect(read(list()).backup.tables.shoppingList).toEqual([
      list({ weekId: null, mealsFrom: null, atHome: [] }),
    ]);
  });

  it.each([
    ["a day that is not one", { mealsFrom: "tomorrow" }],
    ["a food without a name", { atHome: [{ ...salt, label: "" }] }],
  ])("refuses %s", (_, extra) => {
    expect(read(list(extra)).ok).toBe(false);
  });
});
