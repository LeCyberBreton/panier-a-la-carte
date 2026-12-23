import { describe, expect, it } from "vitest";

import { suggestedNames } from "./suggestions.js";

const entry = (fr, en) => ({
  id: en,
  names: { fr, en },
  synonyms: { fr: [], en: [] },
});
const entries = [
  entry("poivron", "bell pepper"),
  entry("poireau", "leek"),
  entry("poire", "pear"),
];

describe("suggestedNames", () => {
  it("offers the names that start like what is typed", () => {
    expect(suggestedNames(entries, "poi", "fr")).toEqual([
      "poire",
      "poireau",
      "poivron",
    ]);
    expect(suggestedNames(entries, "Poivr", "fr")).toEqual(["poivron"]);
    expect(suggestedNames(entries, "lee", "en")).toEqual(["leek"]);
  });

  it("offers the short names first", () => {
    const long = entry("pois cassés secs", "split peas");
    expect(suggestedNames([long, ...entries], "poi", "fr").at(-1)).toBe(
      "pois cassés secs",
    );
  });

  it("offers nothing for one letter, or for no match", () => {
    expect(suggestedNames(entries, "p", "fr")).toEqual([]);
    expect(suggestedNames(entries, "lessive", "fr")).toEqual([]);
  });

  it("does not offer what is already typed", () => {
    expect(suggestedNames(entries, "Poivron", "fr")).toEqual([]);
  });

  it("offers five names at most", () => {
    const many = [..."abcdefg"].map((c) => entry(`chou ${c}`, c));
    expect(suggestedNames(many, "chou", "fr")).toHaveLength(5);
  });
});
