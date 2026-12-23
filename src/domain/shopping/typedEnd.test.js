import { describe, expect, it } from "vitest";

import { typedEnd } from "./typedEnd.js";

describe("the article being typed (CRS-15)", () => {
  it.each([
    ["carot", "", "carot"],
    ["2 kg de pommes, carot", "2 kg de pommes, ", "carot"],
    ["2 kg de pom", "2 kg de ", "pom"],
    ["du lait et des œu", "du lait et des ", "œu"],
    ["lait 2 litres", "lait 2 litres", ""],
    ["", "", ""],
  ])("finds the end of « %s »", (text, before, typed) => {
    expect(typedEnd(text, "fr", [])).toEqual({ before, typed });
  });
});
