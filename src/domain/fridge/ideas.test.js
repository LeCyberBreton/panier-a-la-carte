import { describe, expect, it } from "vitest";

import { BY_ID, person, recipe } from "../menus/fixtures.js";
import { fridgeIdeas, splitLines } from "./ideas.js";
import { dishNeeds } from "./needs.js";

const food = (...ids) => ({ key: ids[0], ids });
const lou = person("lou", { allergens: ["nuts"] });
const ideas = (recipes, foods, more = {}) =>
  fridgeIdeas({
    ...{ recipes, foods, first: [], pantry: [], date: "2026-12-07" },
    ...{ guests: ["lou"], byId: BY_ID, people: new Map([["lou", lou]]) },
    ...more,
  });
const titles = ({ found }) => found.map((idea) => idea.recipe.id);

describe("the dishes made with what is left", () => {
  const rice = recipe("rice", [["rice", 100]]);
  const both = recipe("both", [
    ["rice", 100],
    ["bean", 10],
  ]);
  const pork = recipe("pork", [
    ["pork", 100],
    ["bean", 10],
  ]);

  it("puts the fewest missing first, then what uses most (DIS-03)", () => {
    expect(titles(ideas([pork, both, rice], [food("rice")]))).toEqual([
      "rice",
      "both",
    ]);
    const all = [food("rice"), food("bean")];
    expect(titles(ideas([pork, rice, both], all))).toEqual([
      "both",
      "rice",
      "pork",
    ]);
  });

  it("puts what is to finish before all the rest (DIS-02)", () => {
    const foods = [food("rice"), food("pork")];
    expect(titles(ideas([rice, pork], foods))).toEqual(["rice", "pork"]);
    expect(titles(ideas([rice, pork], foods, { first: ["pork"] }))).toEqual([
      "pork",
      "rice",
    ]);
  });

  it("weighs a missing herb less than another food", () => {
    const herbs = recipe("herbs", [["rice", 100]]);
    const line = { quantity: 5, unit: "g", optional: false };
    herbs.lines.push(
      { ...line, ingredientId: "chives" },
      { ...line, ingredientId: "parsley" },
    );
    const { found } = ideas([both, herbs], [food("rice")]);
    expect(found.map((idea) => idea.recipe.id)).toEqual(["herbs", "both"]);
    expect(found[0].missing).toHaveLength(2);
  });

  it("leaves out other seasons, meals and suspended dishes (DIS-05)", () => {
    const others = [
      recipe("summer", [["rice", 100]], { seasons: ["summer"] }),
      recipe("snack", [["rice", 100]], { meals: ["snack"] }),
      recipe("off", [["rice", 100]], { state: "suspended" }),
    ];
    expect(ideas(others, [food("rice")])).toEqual({ found: [], hidden: [] });
  });

  it("never offers a dish with an allergen, or not known, and says so", () => {
    const nut = recipe("nut", [
      ["rice", 100],
      ["nut", 10],
    ]);
    const mix = recipe("mix", [
      ["rice", 100],
      ["mix", 10],
    ]);
    const { found, hidden } = ideas([nut, mix], [food("rice")]);
    expect(found).toEqual([]);
    expect(hidden.map(({ reasons }) => reasons[0].code)).toEqual([
      "allergen",
      "allergenUnknown",
    ]);
    // Someone who does not eat tonight changes nothing (FOY-20).
    expect(titles(ideas([nut], [food("rice")], { guests: [] }))).toEqual([
      "nut",
    ]);
  });

  it("shows a long dish: its time is told, not a reason to hide it", () => {
    const stew = recipe("stew", [["rice", 100]], { cookMinutes: 180 });
    expect(titles(ideas([stew], [food("rice")]))).toEqual(["stew"]);
  });
});

describe("a dish too long for tonight", () => {
  const stew = recipe("stew", [["rice", 100]], {
    prepMinutes: 20,
    cookMinutes: 150,
  });
  const quick = recipe("quick", [
    ["bean", 100],
    ["pork", 100],
    ["rice", 100],
  ]);

  it("comes after the others, even with fewer missing", () => {
    expect(titles(ideas([stew, quick], [food("rice")]))).toEqual([
      "quick",
      "stew",
    ]);
  });

  it("still comes first when it uses what is to finish", () => {
    const foods = [food("rice"), food("bean")];
    const bean = recipe("bean", [["bean", 100]]);
    expect(titles(ideas([bean, stew], foods, { first: ["rice"] }))).toEqual([
      "stew",
      "bean",
    ]);
  });
});

describe("the lines of a dish", () => {
  it("tells apart what is there, missing, in stock and optional", () => {
    const dish = recipe("dish", [
      ["rice", 1],
      ["bean", 1],
      ["pork", 1],
    ]);
    dish.lines.push({ ingredientId: "nut", quantity: 1, optional: true });
    const parts = splitLines(dish, [food("rice")], ["pork"]);
    const ids = Object.values(parts).map((p) => p.map((l) => l.ingredientId));
    expect(ids).toEqual([["rice"], ["bean"], ["pork"], ["nut"]]);
  });

  it("counts for those who eat, rounded as on a list (REC-30)", () => {
    const lines = [
      { ingredientId: "rice", quantity: 400, unit: "g" },
      { ingredientId: "egg", quantity: 4, unit: "piece" },
    ];
    const people = new Map([
      ["lou", person("lou")],
      ["kim", person("kim", { coefficient: 0.6 })],
    ]);
    const amounts = (guests, eaters) =>
      dishNeeds(lines, { servings: 4 }, guests, people, eaters).map(
        (n) => n.quantity,
      );
    expect(amounts(["lou", "kim"])).toEqual([160, 2]);
    expect(amounts([])).toEqual([400, 4]);
    // With nobody known, for the number told (DIS-06).
    expect(amounts([], 1)).toEqual([100, 1]);
    expect(amounts(["lou", "kim"], 1)).toEqual([160, 2]);
  });
});
