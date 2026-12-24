import { describe, expect, it } from "vitest";

import { frenchSpaces } from "./frenchSpaces.js";

describe("the spaces of French that do not break", () => {
  it("holds the marks to their word, at any depth", () => {
    expect(
      frenchSpaces({ a: "Une allergie ?", b: { c: "« Prix » : 5 % ; oui !" } }),
    ).toEqual({
      a: "Une allergie\u00a0?",
      b: { c: "«\u00a0Prix\u00a0»\u00a0: 5\u00a0%\u00a0; oui\u00a0!" },
    });
  });

  it("leaves the other spaces", () => {
    expect(frenchSpaces("Faire la liste")).toBe("Faire la liste");
  });
});
