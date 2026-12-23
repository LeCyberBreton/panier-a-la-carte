import { describe, expect, it } from "vitest";

import { readItemDraft } from "./itemDraft.js";

const draft = (fields) => ({
  label: "Carrots",
  quantity: "",
  unit: "piece",
  ...fields,
});

describe("readItemDraft", () => {
  it("accepts an item without quantity", () => {
    expect(readItemDraft(draft({ label: "  Soap " }))).toEqual({
      ok: true,
      content: { label: "Soap", quantity: null, unit: null },
    });
  });

  it("converts the quantity to its base unit", () => {
    expect(readItemDraft(draft({ quantity: "1,2", unit: "kg" }))).toEqual({
      ok: true,
      content: { label: "Carrots", quantity: 1200, unit: "g" },
    });
  });

  it("names the field to correct", () => {
    expect(readItemDraft(draft({ label: "  " }))).toEqual({
      ok: false,
      error: "label",
    });
    expect(readItemDraft(draft({ quantity: "two" }))).toEqual({
      ok: false,
      error: "quantity",
    });
  });
});
