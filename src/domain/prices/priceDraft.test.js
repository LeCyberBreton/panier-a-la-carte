import { describe, expect, it } from "vitest";

import { parseCents, readPriceDraft } from "./priceDraft.js";

const draft = (extra) => ({
  price: "2,30",
  quantity: "12",
  unit: "piece",
  discount: "",
  perMeasure: false,
  ...extra,
});

describe("price fields", () => {
  it("reads euros as whole cents", () => {
    expect(["2,3", "2.30", "0,07", "12"].map(parseCents)).toEqual([
      230, 230, 7, 1200,
    ]);
    expect(["", "-1", "1,234", "abc"].map(parseCents)).toEqual([
      null,
      null,
      null,
      null,
    ]);
  });

  it("keeps the shown price and the discount apart (REF-06)", () => {
    expect(readPriceDraft(draft({ discount: "0,50" })).content).toEqual({
      cents: 230,
      discountCents: 50,
      quantity: 12,
      unit: "piece",
    });
  });

  it("works out the total from a price per kilo (S41)", () => {
    const weighed = draft({ price: "1,36", quantity: "2,043", unit: "kg" });
    const read = readPriceDraft({ ...weighed, perMeasure: true });
    expect(read.content).toMatchObject({ cents: 278, quantity: 2043 });
  });

  it("names the field to correct", () => {
    expect(readPriceDraft(draft({ price: "0" })).error).toBe("price");
    expect(readPriceDraft(draft({ quantity: "" })).error).toBe("quantity");
    expect(readPriceDraft(draft({ discount: "3" })).error).toBe("discount");
    expect(readPriceDraft(draft({ byWeight: true })).error).toBe("weight");
  });
});
