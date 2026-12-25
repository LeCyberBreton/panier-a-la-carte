import { describe, expect, it } from "vitest";

import catalogue from "./catalogue.json";
import { CHEESE_TYPES } from "../../domain/ingredients/courses.js";
import { resolveIngredients } from "../../domain/ingredients/resolve.js";
import { courseChoices, isCourse } from "../../domain/menus/courses.js";
import { BY_ID, person, recipe, week } from "../../domain/menus/fixtures.js";
import { generateWeek } from "../../domain/menus/generate.js";
import { withCourses } from "../../domain/menus/withCourses.js";

const mapOf = (records = []) =>
  new Map([
    ...BY_ID,
    ...resolveIngredients(catalogue, records).map((entry) => [entry.id, entry]),
  ]);
const RECIPES = "abcdefghijklmnop"
  .split("")
  .map((id) => recipe(id, [["rice", 80]], { meals: ["lunch", "dinner"] }));
const contextOf = ({ needs, cheese, records } = {}) => ({
  recipes: RECIPES,
  byId: mapOf(records),
  nutrition: catalogue.nutrition,
  people: new Map([["lou", person("lou", needs)]]),
  dayLimits: null,
  cheese,
});
const generate = (options, base = week()) =>
  generateWeek({ week: base, ...contextOf(options) });
const mains = (slots) =>
  slots.filter(({ meal }) => ["lunch", "dinner"].includes(meal));
const idsOf = (slots, kind) =>
  mains(slots).flatMap(({ extras }) =>
    extras.filter((e) => e.kind === kind).map((e) => e.ingredientId),
  );
const own = (fields) => ({
  ...{ id: "mine", baseId: null, name: "Mine", aisle: "chilled", unit: "g" },
  ...{ thresholds: {}, ...fields },
});

describe("the cheese and the dessert of a meal (MEN-34)", () => {
  it("come with every lunch and dinner, and with no other meal", () => {
    const slots = generate();
    for (const { extras } of mains(slots)) {
      expect(extras.map((e) => e.kind)).toEqual(["cheese", "dessert"]);
    }
    const others = slots.filter((slot) => !mains(slots).includes(slot));
    expect(others.flatMap(({ extras }) => extras).some(isCourse)).toBe(false);
  });

  it("are few in a week, never the same twice in a row", () => {
    const slots = generate();
    const cheeses = idsOf(slots, "cheese");
    expect(new Set(cheeses).size).toBe(3);
    const desserts = idsOf(slots, "dessert");
    expect(new Set(desserts).size).toBe(6);
    for (const ids of [cheeses, desserts]) {
      expect(ids.some((id, place) => id === ids[place + 1])).toBe(false);
    }
  });

  it("are of the season of the meal", () => {
    const [slot] = week().slots;
    const ids = courseChoices("dessert", slot, contextOf()).map((e) => e.id);
    expect(ids).toContain("clementine");
    expect(ids).not.toContain("strawberries");
  });

  it("suit every guest: neither for an allergy to milk, a fruit for a vegan", () => {
    const allergic = generate({ needs: { allergens: ["milk"] } });
    expect(idsOf(allergic, "cheese")).toEqual([]);
    expect(idsOf(allergic, "dessert")).toHaveLength(14);
    const vegan = generate({ needs: { diets: ["vegan"] } });
    expect(idsOf(vegan, "cheese")).toEqual([]);
    expect(idsOf(vegan, "dessert")).not.toContain("plain-yoghurt");
  });

  it("stay on a meal kept from the generation", () => {
    const base = { ...week(), slots: generate() };
    const extras = [{ ...base.slots[1].extras[0], off: true }];
    base.slots[1] = { ...base.slots[1], state: "locked", extras };
    expect(generate({}, base)[1].extras).toEqual(extras);
  });
});

describe("the cheeses wanted", () => {
  it("leave out the types unticked (MEN-35)", () => {
    const skipped = ["soft", "blue", "cow"];
    const slots = generate({ cheese: { on: true, skipped } });
    expect(new Set(idsOf(slots, "cheese"))).toEqual(new Set(["ossau-iraty"]));
  });

  it("are none once turned off; the desserts stay (MEN-36)", () => {
    const slots = generate({ cheese: { on: false, skipped: [] } });
    expect(idsOf(slots, "cheese")).toEqual([]);
    expect(idsOf(slots, "dessert")).toHaveLength(14);
  });

  it("count those of the user's own, by their types (CAT-08)", () => {
    const records = [
      own({ category: "cheese", cheeseTypes: ["soft", "sheep"] }),
    ];
    const found = (skipped) =>
      courseChoices(
        "cheese",
        week().slots[1],
        contextOf({ records, cheese: { on: true, skipped } }),
      ).map(({ id }) => id);
    expect(found([])).toContain("mine");
    expect(found(["sheep"])).not.toContain("mine");
  });
});

describe("a dish chosen by hand", () => {
  const choose = (base, change, context = contextOf()) =>
    withCourses(base, 1, () => change, context)(base.slots[1]);

  it("comes with a cheese and a dessert, unless it has some", () => {
    const made = choose(week(), { recipeId: "a", state: "locked" });
    expect(made.extras.map((e) => e.kind)).toEqual(["cheese", "dessert"]);
    const base = week();
    base.slots[1] = { ...base.slots[1], extras: made.extras };
    expect(choose(base, { recipeId: "b" })).toEqual({ recipeId: "b" });
  });

  it("changes nothing else: another change, or nothing read yet", () => {
    expect(choose(week(), { picnic: true })).toEqual({ picnic: true });
    expect(choose(week(), { recipeId: "a" }, null)).toEqual({ recipeId: "a" });
  });
});

describe("the cheeses of the catalogue (MEN-35)", () => {
  it("cover every type that can be unticked", () => {
    const types = catalogue.ingredients.flatMap(
      ({ course }) => course?.types ?? [],
    );
    expect([...new Set(types)].sort()).toEqual([...CHEESE_TYPES].sort());
  });
});
