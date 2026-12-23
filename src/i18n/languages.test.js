import { describe, expect, it } from "vitest";

import { detectLanguage, isSupportedLanguage } from "./languages.js";

describe("isSupportedLanguage", () => {
  it("accepts the displayed languages and nothing else", () => {
    expect(isSupportedLanguage("fr")).toBe(true);
    expect(isSupportedLanguage("en")).toBe(true);
    for (const value of ["de", "FR", "", null, undefined, 3]) {
      expect(isSupportedLanguage(value)).toBe(false);
    }
  });
});

describe("detectLanguage", () => {
  it.each([
    [["fr-FR", "en-US"], "fr"],
    [["EN-gb"], "en"],
    [["de-DE", "fr"], "fr"],
    [["de-DE"], "en"],
    [[], "en"],
  ])("reads %j as %s", (preferred, expected) => {
    expect(detectLanguage(preferred)).toBe(expected);
  });
});
