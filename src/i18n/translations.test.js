import { describe, expect, it } from "vitest";

import english from "./en/common.json";
import french from "./fr/common.json";

// A missing translation must block continuous integration.
function flatten(texts, prefix = "") {
  return Object.entries(texts).flatMap(([key, value]) =>
    typeof value === "string"
      ? [[`${prefix}${key}`, value]]
      : flatten(value, `${prefix}${key}.`),
  );
}

function placeholders(text) {
  return (text.match(/{{[^}]+}}/g) ?? []).sort();
}

describe("translations", () => {
  const frenchTexts = new Map(flatten(french));
  const englishTexts = new Map(flatten(english));

  it("has the same keys in both languages", () => {
    expect([...englishTexts.keys()].sort()).toEqual(
      [...frenchTexts.keys()].sort(),
    );
  });

  it("has no empty text", () => {
    const texts = [...frenchTexts.values(), ...englishTexts.values()];
    expect(texts.filter((text) => !text.trim())).toEqual([]);
  });

  it("uses the same variables in both languages", () => {
    for (const [key, text] of frenchTexts) {
      expect(placeholders(englishTexts.get(key) ?? ""), key).toEqual(
        placeholders(text),
      );
    }
  });
});
