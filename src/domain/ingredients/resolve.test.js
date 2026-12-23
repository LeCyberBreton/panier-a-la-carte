import { describe, expect, it } from "vitest";

import { CATALOGUE, record } from "./fixtures.js";
import { confidenceOf, entryName, resolveIngredients } from "./resolve.js";

const find = (entries, id) => entries.find((entry) => entry.id === id);

describe("confidenceOf", () => {
  const sourced = { confidence: "sourced" };
  const all = (extra = {}) => ({
    fructose: sourced,
    lactose: sourced,
    sorbitol: sourced,
    mannitol: sourced,
    fructans: sourced,
    gos: sourced,
    ...extra,
  });

  it("is unevaluated while a sub-group is missing", () => {
    expect(confidenceOf({})).toBe("unevaluated");
    const { gos, ...five } = all();
    expect(gos).toBe(sourced);
    expect(confidenceOf(five)).toBe("unevaluated");
  });

  it("is sourced only when the six limits are", () => {
    expect(confidenceOf(all())).toBe("sourced");
    expect(confidenceOf(all({ gos: { confidence: "estimated" } }))).toBe(
      "estimated",
    );
  });

  it("is personal as soon as the user typed one limit", () => {
    const mixed = all({
      gos: { confidence: "estimated" },
      lactose: { confidence: "personal" },
    });
    expect(confidenceOf(mixed)).toBe("personal");
  });
});

describe("resolveIngredients", () => {
  it("shows the catalogue as it is without any personal record", () => {
    const entries = resolveIngredients(CATALOGUE, []);
    expect(entries.map((entry) => entry.id)).toEqual([
      "leaf",
      "pod",
      "egg-test",
    ]);
    expect(find(entries, "leaf").confidence).toBe("sourced");
    expect(find(entries, "leaf").corrected).toEqual([]);
    expect(find(entries, "leaf").origin).toBe("catalogue");
  });

  it("applies a correction to the sub-group it names only", () => {
    const fix = record({ baseId: "leaf", thresholds: { gos: { limitG: 2 } } });
    const leaf = find(resolveIngredients(CATALOGUE, [fix]), "leaf");
    expect(leaf.thresholds.gos).toEqual({
      limitG: 2,
      source: null,
      date: null,
      confidence: "personal",
    });
    expect(leaf.thresholds.lactose.limitG).toBe(10);
    expect(leaf.corrected).toEqual(["gos"]);
    expect(leaf.customId).toBe("c1");
    expect(leaf.confidence).toBe("personal");
  });

  it("does not touch the embedded catalogue", () => {
    const fix = record({ baseId: "leaf", thresholds: { gos: { limitG: 2 } } });
    resolveIngredients(CATALOGUE, [fix]);
    expect(CATALOGUE.ingredients[0].thresholds.gos.limitG).toBe(10);
  });

  it("keeps the newest of two corrections of the same ingredient", () => {
    const old = record({ baseId: "pod", thresholds: { gos: { limitG: 1 } } });
    const recent = record({
      id: "c2",
      baseId: "pod",
      thresholds: { gos: { limitG: 4 } },
      updatedAt: "2026-03-01T00:00:00.000Z",
    });
    for (const records of [
      [old, recent],
      [recent, old],
    ]) {
      const pod = find(resolveIngredients(CATALOGUE, records), "pod");
      expect(pod.thresholds.gos.limitG).toBe(4);
    }
  });

  it("ignores a correction whose ingredient left the catalogue", () => {
    const orphan = record({
      baseId: "gone",
      thresholds: { gos: { free: true } },
    });
    expect(resolveIngredients(CATALOGUE, [orphan])).toHaveLength(3);
  });

  it("adds personal ingredients, unevaluated unless all six are typed", () => {
    const mine = record({ name: "Ma soupe", aisle: "other", unit: "g" });
    const entry = find(resolveIngredients(CATALOGUE, [mine]), "c1");
    expect(entry).toMatchObject({
      origin: "own",
      name: "Ma soupe",
      confidence: "unevaluated",
      allergens: null,
      customId: "c1",
    });
    const six = Object.fromEntries(
      ["fructose", "lactose", "sorbitol", "mannitol", "fructans", "gos"].map(
        (group) => [group, { free: true }],
      ),
    );
    const full = record({ name: "Ma soupe", unit: "g", thresholds: six });
    expect(find(resolveIngredients(CATALOGUE, [full]), "c1").confidence).toBe(
      "personal",
    );
  });
});

describe("entryName", () => {
  it("uses the language asked, and the typed name of a personal one", () => {
    const [leaf] = resolveIngredients(CATALOGUE, []);
    expect(entryName(leaf, "fr")).toBe("feuille d'essai");
    expect(entryName(leaf, "en")).toBe("test leaf");
    const own = resolveIngredients(CATALOGUE, [record({ name: "Mine" })]).pop();
    expect(entryName(own, "fr")).toBe("Mine");
    expect(entryName(own, "en")).toBe("Mine");
  });
});
