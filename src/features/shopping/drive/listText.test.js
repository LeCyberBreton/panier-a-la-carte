import { describe, expect, it } from "vitest";

import { listText } from "./listText.js";

describe("list as text", () => {
  it("writes one article per line, with its quantity if it has one", () => {
    const items = [
      { label: "Carrots", quantity: 2000, unit: "g" },
      { label: "Salt", quantity: null, unit: null },
    ];
    const write = ({ quantity, unit }) => `${quantity / 1000} ${unit}`;
    expect(listText(items, write)).toBe("Carrots : 2 g\nSalt");
  });
});
