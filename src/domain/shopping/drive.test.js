import { describe, expect, it } from "vitest";

import { missingContents, pendingCount, toOrder } from "./drive.js";

const item = (label, status, extra = {}) => ({
  label,
  status,
  quantity: null,
  unit: null,
  aisle: null,
  storeId: null,
  ...extra,
});

describe("drive order", () => {
  const items = [
    item("Milk", "todo", { aisle: "chilled" }),
    item("Apples", "inCart", { aisle: "vegetables" }),
    item("Bread", "taken"),
    item("Salt", "notFound", { quantity: 500, unit: "g", storeId: "s1" }),
  ];

  it("keeps what is not yet received, aisle by aisle", () => {
    expect(toOrder(items).map((one) => one.label)).toEqual(["Apples", "Milk"]);
  });

  it("counts what has no outcome yet", () => {
    expect(pendingCount(items)).toBe(2);
  });

  it("turns the missing items into new ones (CRS-43)", () => {
    expect(missingContents(items)).toEqual([
      {
        label: "Salt",
        quantity: 500,
        unit: "g",
        aisle: null,
        storeId: "s1",
        ingredientId: null,
      },
    ]);
  });
});
