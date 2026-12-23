import { describe, expect, it } from "vitest";

import { bareEgg, beanA, egg, mystery, plain, strict } from "./fixtures.js";
import { ratioOf } from "./ratio.js";

const of = (entry, quantity, subgroup = "gos") =>
  ratioOf({ entry, quantity }, subgroup);

describe("ratioOf", () => {
  it("divides the quantity by the limit", () => {
    expect(of(beanA, 20)).toEqual({ ratio: 0.5 });
    expect(of(beanA, 40)).toEqual({ ratio: 1 });
    expect(of(beanA, 80)).toEqual({ ratio: 2 });
  });

  it("converts a piece to grams first", () => {
    expect(of(egg, 1)).toEqual({ ratio: 1 });
  });

  it("counts nothing for an ingredient without the sub-group", () => {
    expect(of(plain, 500)).toEqual({ ratio: 0 });
    expect(of(beanA, 500, "lactose")).toEqual({ ratio: 0 });
  });

  it("counts nothing for a quantity of zero, even when the limit is unknown", () => {
    expect(of(beanA, 0)).toEqual({ ratio: 0 });
    expect(of(mystery, 0, "lactose")).toEqual({ ratio: 0 });
    expect(of(beanA, -3)).toEqual({ ratio: 0 });
    expect(of(beanA, Number.NaN)).toEqual({ ratio: 0 });
  });

  it("makes any quantity go over a limit of zero, without needing its weight", () => {
    expect(of(strict, 1)).toEqual({ ratio: Infinity });
    expect(of({ ...strict, unit: "piece" }, 1)).toEqual({ ratio: Infinity });
  });

  it("says why it cannot tell, and never counts the unknown as harmless", () => {
    expect(of(mystery, 10, "lactose")).toEqual({ unknown: "limit" });
    expect(of(bareEgg, 1)).toEqual({ unknown: "conversion" });
  });
});
