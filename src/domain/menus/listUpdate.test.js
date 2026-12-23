import { describe, expect, it } from "vitest";

import { hasChanges, planListUpdate } from "./listUpdate.js";

const MON = [{ date: "2026-12-07", meal: "lunch" }];
const want = (ingredientId, quantity, meals = MON) => ({
  ingredientId,
  unit: "g",
  quantity,
  label: ingredientId,
  meals,
});
const item = (ingredientId, quantity, more = {}) => ({
  id: ingredientId,
  ingredientId,
  unit: "g",
  quantity,
  weekQuantity: quantity,
  status: "todo",
  fromWeek: true,
  meals: MON,
  ...more,
});
const ids = (entries) => entries.map((e) => (e.item ?? e).ingredientId);

describe("the update of the list of a week (MEN-31, CRS-10 to CRS-13)", () => {
  it("adds, takes out and changes what is still to buy", () => {
    const plan = planListUpdate(
      [item("rice", 200), item("leek", 100), item("egg", 6)],
      [want("rice", 300), want("egg", 6), want("kale", 80)],
    );
    expect(ids(plan.add)).toEqual(["kale"]);
    expect(ids(plan.remove)).toEqual(["leek"]);
    expect(plan.change).toMatchObject([
      { item: { id: "rice" }, quantity: 300, manual: false },
    ]);
    expect(hasChanges(plan)).toBe(true);
    expect(hasChanges(planListUpdate([item("egg", 6)], [want("egg", 6)]))).toBe(
      false,
    );
  });

  it("keeps items added by hand and those bought, adding a complement", () => {
    const own = { ...item("soap", 1), fromWeek: false, ingredientId: null };
    const plan = planListUpdate(
      [
        own,
        item("rice", 200, { status: "taken" }),
        item("leek", 100, { status: "taken" }),
      ],
      [want("rice", 350)],
    );
    expect(plan.remove).toEqual([]);
    expect(plan.complement).toMatchObject([
      { ingredientId: "rice", quantity: 150 },
    ]);
    expect(plan.add).toEqual([]);
  });

  it("marks a quantity changed by hand, and updates the meals", () => {
    const tue = [...MON, { date: "2026-12-08", meal: "dinner" }];
    const plan = planListUpdate(
      [
        item("rice", 500, { weekQuantity: 200 }),
        item("leek", 90, { weekQuantity: 100 }),
      ],
      [want("rice", 300, tue)],
    );
    expect(plan.change).toMatchObject([{ quantity: 300, manual: true }]);
    expect(plan.remove).toMatchObject([{ item: { id: "leek" }, manual: true }]);
    expect(plan.meals).toMatchObject([{ item: { id: "rice" }, meals: tue }]);
  });
});
