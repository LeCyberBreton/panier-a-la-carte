import { describe, expect, it } from "vitest";

import { itemKey } from "./itemKey.js";

describe("itemKey", () => {
  it("ignores capitals, accents and extra spaces", () => {
    expect(itemKey("  Crème   FRAÎCHE ")).toBe(itemKey("creme fraiche"));
  });

  it("keeps plurals apart", () => {
    expect(itemKey("Carotte")).not.toBe(itemKey("Carottes"));
  });
});
