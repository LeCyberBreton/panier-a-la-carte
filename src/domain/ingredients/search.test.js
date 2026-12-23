import { describe, expect, it } from "vitest";

import { CATALOGUE, record } from "./fixtures.js";
import { resolveIngredients } from "./resolve.js";
import { searchIngredients } from "./search.js";

const entries = resolveIngredients(CATALOGUE, [
  record({ name: "Gousse maison", unit: "g" }),
]);
const ids = (text, language = "fr") =>
  searchIngredients(entries, text, language).map((entry) => entry.id);

describe("searchIngredients", () => {
  it("lists everything for an empty search, by name in the language", () => {
    expect(ids("")).toEqual(["leaf", "pod", "c1", "egg-test"]);
    expect(ids("  ")).toEqual(["leaf", "pod", "c1", "egg-test"]);
    expect(ids("", "en")).toEqual(["c1", "egg-test", "leaf", "pod"]);
  });

  it("ignores accents, capitals and the plural", () => {
    expect(ids("FEUILLES")).toEqual(["leaf"]);
    expect(ids("oeuf")).toEqual(["egg-test"]);
    expect(ids("ŒUF d'essai")).toEqual(["egg-test"]);
  });

  it("matches the start of a word", () => {
    expect(ids("feu")).toEqual(["leaf"]);
    expect(ids("d'es")).toEqual(["leaf", "egg-test"]);
  });

  it("needs every word of the search", () => {
    expect(ids("feuille essai")).toEqual(["leaf"]);
    expect(ids("feuille gousse")).toEqual([]);
  });

  it("searches both languages and the synonyms", () => {
    expect(ids("test leaf")).toEqual(["leaf"]);
    expect(ids("test leaf", "en")).toEqual(["leaf"]);
    expect(ids("salade")).toEqual(["leaf"]);
    expect(ids("salad", "en")).toEqual(["leaf"]);
  });

  it("puts the exact name first, then the start, then the rest", () => {
    expect(ids("gousse")[0]).toBe("pod");
    expect(ids("gousse")).toEqual(["pod", "c1"]);
    expect(ids("maison")).toEqual(["c1"]);
  });

  it("finds nothing for an unknown word", () => {
    expect(ids("zzz")).toEqual([]);
  });
});
