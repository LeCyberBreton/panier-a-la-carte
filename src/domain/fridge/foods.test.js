import { describe, expect, it } from "vitest";

import { fridgeFoods, searchFoods } from "./foods.js";

const using = (...ids) => ({
  lines: ids.map((ingredientId) => ({ ingredientId })),
});

describe("the foods to tick (DIS-01)", () => {
  it("puts the kinds of a food together and leaves out the pantry", () => {
    const foods = fridgeFoods(
      [using("comte", "salt"), using("feta", "turnip")],
      ["salt"],
    );
    expect(foods.map(({ key }) => key)).toEqual(["cheese", "turnip"]);
    expect(foods[0].ids).toContain("feta");
    expect(foods[1]).toEqual({
      key: "turnip",
      ids: ["turnip"],
      grouped: false,
    });
  });

  it("finds a food without its accents", () => {
    const foods = [{ name: "Épinards" }, { name: "Œufs" }];
    expect(searchFoods(foods, "epi")).toEqual([foods[0]]);
    expect(searchFoods(foods, "oeuf")).toEqual([foods[1]]);
    expect(searchFoods(foods, " ")).toEqual(foods);
  });
});
