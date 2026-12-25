import { describe, expect, it } from "vitest";

import { ROLES } from "../../domain/substitutions/roles.js";
import { AISLES } from "../../domain/shopping/aisles.js";
import { BASE_UNITS } from "../../domain/shopping/quantity.js";
import catalogue from "./catalogue.json";

describe("embedded catalogue", () => {
  it("has a version to show in the about screen (LIC-07)", () => {
    expect(catalogue.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("gives every ingredient a unique identifier and a name in both languages", () => {
    const ids = catalogue.ingredients.map((ingredient) => ingredient.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { names } of catalogue.ingredients) {
      expect(names.fr).not.toBe("");
      expect(names.en).not.toBe("");
    }
  });

  it("only uses the aisles, units and states that the application knows", () => {
    const states = ["raw", "cooked", "canned", "dry", "as-sold"];
    for (const { aisle, unit, state } of catalogue.ingredients) {
      expect(AISLES).toContain(aisle);
      expect(BASE_UNITS).toContain(unit);
      expect(states).toContain(state);
    }
  });

  it("always names the source and the date of a value (CAT-05)", () => {
    const known = new Set(catalogue.sources.map((source) => source.id));
    for (const ingredient of catalogue.ingredients) {
      const values = Object.values(ingredient.thresholds);
      if (ingredient.saturatedFat) {
        values.push(ingredient.saturatedFat);
      }
      for (const value of values) {
        expect(known).toContain(value.source);
        expect(value.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("never marks an ingredient as sourced without all six sub-groups", () => {
    for (const { confidence, thresholds } of catalogue.ingredients) {
      if (confidence !== "unevaluated") {
        expect(Object.keys(thresholds)).toHaveLength(6);
      }
    }
  });

  it("only replaces an ingredient of the catalogue by another one (SUB-01)", () => {
    const ids = new Set(catalogue.ingredients.map(({ id }) => id));
    const pairs = new Set();
    for (const { from, to, ratio, role, note } of catalogue.substitutions) {
      expect(ids).toContain(from);
      expect(ids).toContain(to);
      expect(from).not.toBe(to);
      expect(ratio).toBeGreaterThan(0);
      expect(ROLES).toContain(role);
      expect(note === null || (note.fr && note.en)).toBeTruthy();
      expect(pairs.has(`${from}>${to}`)).toBe(false);
      pairs.add(`${from}>${to}`);
    }
  });

  it("gives each project recipe a main ingredient, for the variety of the menus", () => {
    const ids = new Set(catalogue.ingredients.map((entry) => entry.id));
    for (const recipe of catalogue.recipes) {
      expect(ids.has(recipe.mainIngredientId)).toBe(true);
    }
  });

  it("offers quick lunches and dinners, ready in under 20 minutes", () => {
    const quick = catalogue.recipes.filter(
      ({ meals, prepMinutes, cookMinutes, restMinutes }) =>
        meals.includes("dinner") &&
        prepMinutes + cookMinutes + (restMinutes ?? 0) < 20,
    );
    expect(quick.length).toBeGreaterThanOrEqual(10);
  });
});
