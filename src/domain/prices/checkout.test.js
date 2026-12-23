import { describe, expect, it } from "vitest";

import { checkoutVerdict, expectedOf, unpaidItems } from "./checkout.js";

const item = (id, status) => ({ id, status });

describe("the items a checkout covers (C1)", () => {
  it("takes what is taken or replaced and not yet paid", () => {
    const items = [
      item("a", "taken"),
      item("b", "replaced"),
      item("c", "todo"),
      item("d", "notFound"),
      item("e", "taken"),
      item("f", "inCart"),
    ];
    const earlier = [{ itemIds: ["e"] }];
    expect(unpaidItems(items, earlier).map(({ id }) => id)).toEqual(["a", "b"]);
  });
});

describe("what the amount paid says", () => {
  const checkout = (paidCents, extra = {}) => ({
    expectedCents: 2340,
    missing: 0,
    discountCents: 0,
    paidCents,
    ...extra,
  });

  it("accepts a difference up to the tolerance, either way (C4)", () => {
    expect(checkoutVerdict(checkout(2340), 100)).toEqual({
      difference: 0,
      verdict: "ok",
    });
    expect(checkoutVerdict(checkout(2440), 100).verdict).toBe("ok");
    expect(checkoutVerdict(checkout(2240), 100).verdict).toBe("ok");
  });

  it("asks for the receipt beyond it", () => {
    expect(checkoutVerdict(checkout(2570), 100)).toEqual({
      difference: 230,
      verdict: "check",
    });
  });

  it("deducts the discount on the total first (PRX-06)", () => {
    expect(
      checkoutVerdict(checkout(2140, { discountCents: 200 }), 100),
    ).toEqual({ difference: 0, verdict: "ok" });
  });

  it("cannot conclude on a partial total", () => {
    expect(checkoutVerdict(checkout(2340, { missing: 2 }), 100).verdict).toBe(
      "partial",
    );
  });

  it("says nothing when no price is known", () => {
    const nothing = { expectedCents: 0, missing: 24 };
    expect(checkoutVerdict(checkout(8000, nothing), 100).verdict).toBe("none");
  });

  it("starts from what the items are expected to cost", () => {
    const known = { products: [], records: [] };
    expect(expectedOf([item("a", "taken")], null, known)).toEqual({
      itemIds: ["a"],
      expectedCents: 0,
      missing: 1,
      estimated: 0,
    });
  });
});
