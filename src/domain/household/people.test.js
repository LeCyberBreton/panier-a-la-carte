import { describe, expect, it } from "vitest";

import { isCoefficient, newPerson } from "./people.js";

describe("a person of the household (FOY-01 to FOY-05)", () => {
  it("needs only a name, and is then an adult member", () => {
    expect(newPerson({ name: "  Sam " })).toMatchObject({
      name: "Sam",
      kind: "member",
      ageBand: "adult",
      coefficient: 1,
      allergens: [],
    });
  });

  it("gets the portion of its age band", () => {
    expect(newPerson({ name: "A", ageBand: "child" }).coefficient).toBe(0.6);
    expect(newPerson({ name: "B", ageBand: "toddler" }).coefficient).toBe(0.3);
    expect(newPerson({ name: "C", kind: "guest" }).kind).toBe("guest");
  });

  it("keeps a coefficient above 0 and at most 3", () => {
    expect(isCoefficient(0.3)).toBe(true);
    expect(isCoefficient(3)).toBe(true);
    expect(isCoefficient(0)).toBe(false);
    expect(isCoefficient(3.5)).toBe(false);
    expect(isCoefficient(Number.NaN)).toBe(false);
  });
});
