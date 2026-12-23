import { describe, expect, it } from "vitest";

import { absentLabels, recurringOf } from "./recurring.js";

const milk = { label: "Milk", quantity: 1000, unit: "ml" };
const bread = { label: "Bread", quantity: null, unit: null };

describe("recurring items (CRS-07)", () => {
  it("finds the recurring item of an article, whatever its case", () => {
    expect(recurringOf(" MILK ", [milk, bread])).toBe(milk);
    expect(recurringOf("Eggs", [milk, bread])).toBeUndefined();
  });
});

describe("absentLabels", () => {
  it("keeps the labels that no item has, accents and capitals aside", () => {
    expect(
      absentLabels(
        ["Lait", "Œufs", "Pain"],
        [{ label: "lait" }, { label: "Pain " }],
      ),
    ).toEqual(["Œufs"]);
  });
});
