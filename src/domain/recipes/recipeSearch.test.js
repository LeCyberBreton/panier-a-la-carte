import { describe, expect, it } from "vitest";

import { recipeFields } from "./fixtures.js";
import {
  NO_FILTERS,
  activeFilters,
  filterRecipes,
  filterToLoosen,
} from "./recipeSearch.js";
import { localDay, seasonOf } from "./seasons.js";

const recipe = (id, changes) => ({ id, ...recipeFields(changes) });
const soup = recipe("soup", {
  title: "Crème de légumes",
  prepMinutes: 15,
  seasons: ["winter"],
  mainIngredientId: "leaf",
  meals: ["dinner"],
});
const salad = recipe("salad", {
  title: "Salade d'été",
  prepMinutes: 10,
  seasons: ["summer"],
  meals: ["lunch"],
  portable: true,
  lines: [{ ingredientId: "carrot", quantity: 1, unit: "g", optional: false }],
  mainIngredientId: "carrot",
});
const bake = recipe("bake", {
  title: "Gratin",
  prepMinutes: 30,
  equipment: ["oven"],
  mainIngredientId: "leaf",
});
const resting = recipe("resting", { title: "Old soup", state: "suspended" });
const trying = recipe("trying", { title: "New soup", state: "toTry" });
const all = [soup, salad, bake, resting];
const ids = (filters) =>
  filterRecipes(all, { ...NO_FILTERS, ...filters }).map((r) => r.id);

describe("the search of recipes (2.8)", () => {
  it("shows every recipe but the suspended ones without a filter (SUS-03)", () => {
    expect(ids({})).toEqual(["soup", "salad", "bake"]);
    const found = filterRecipes([...all, trying], NO_FILTERS);
    expect(found.map((r) => r.id)).toContain("trying");
    expect(activeFilters(NO_FILTERS)).toEqual([]);
  });

  it("finds a title without accents nor capitals (RCH-01)", () => {
    expect(ids({ text: "CREME" })).toEqual(["soup"]);
    expect(ids({ text: "ete" })).toEqual(["salad"]);
  });

  it("filters by time, season, main food, meal, picnic and equipment", () => {
    expect(ids({ maxPrep: 15 })).toEqual(["soup", "salad"]);
    expect(ids({ season: "winter" })).toEqual(["soup", "bake"]);
    expect(ids({ mainIngredientId: "carrot" })).toEqual(["salad"]);
    expect(ids({ meal: "dinner" })).toEqual(["soup", "bake"]);
    expect(ids({ portable: true })).toEqual(["salad"]);
    expect(ids({ equipment: [] })).toEqual(["soup", "salad"]);
    expect(ids({ equipment: ["oven"] })).toEqual(["soup", "salad", "bake"]);
  });

  it("combines the filters (RCH-06)", () => {
    const filters = { maxPrep: 20, season: "winter", mainIngredientId: "leaf" };
    expect(ids(filters)).toEqual(["soup"]);
    expect(activeFilters({ ...NO_FILTERS, ...filters })).toEqual([
      "maxPrep",
      "season",
      "mainIngredientId",
    ]);
  });

  it("shows the suspended recipes alone, on demand (SUS-03)", () => {
    expect(ids({ suspended: true })).toEqual(["resting"]);
  });

  it("names the filter to loosen when nothing is found (RCH-07)", () => {
    const filters = { ...NO_FILTERS, maxPrep: 10, season: "winter" };
    expect(filterRecipes(all, filters)).toEqual([]);
    // Without the time, two winter recipes; without the season, one.
    expect(filterToLoosen(all, filters)).toBe("maxPrep");
    expect(filterToLoosen(all, { ...NO_FILTERS, text: "zzz" })).toBe("text");
    expect(filterToLoosen([], filters)).toBeNull();
  });
});

describe("the seasons (SAI)", () => {
  it("gives the season of a day, 1 March being spring", () => {
    expect(seasonOf("2026-03-01")).toBe("spring");
    expect(seasonOf("2026-02-28")).toBe("winter");
    expect(seasonOf("2026-08-31")).toBe("summer");
    expect(seasonOf("2026-11-30")).toBe("autumn");
    expect(seasonOf("2026-12-01")).toBe("winter");
  });

  it("writes a local day as meals are dated", () => {
    expect(localDay(new Date(2026, 2, 1, 23, 59))).toBe("2026-03-01");
  });
});
