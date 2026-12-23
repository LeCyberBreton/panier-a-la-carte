import { describe, expect, it } from "vitest";

import { LIMITED, beanA, beanB, plain } from "../verdict/fixtures.js";
import { resolveSubstitutions } from "./resolve.js";
import { suggestReplacements } from "./suggest.js";

const statuses = LIMITED;
const entries = [plain, beanA, beanB];
const sub = (from, to, ratio = 1) => ({
  from,
  to,
  ratio,
  role: "other",
  note: null,
});
const resolved = (...rows) => resolveSubstitutions({ substitutions: rows }, []);
const line = (key, entry, quantity) => ({ key, entry, quantity });
const suggest = (lines, substitutions) =>
  suggestReplacements({ lines, statuses, entries, substitutions });

describe("suggestReplacements", () => {
  it("offers a replacement that makes an over-limit portion compatible", () => {
    const found = suggest(
      [line(7, beanA, 80)],
      resolved(sub("bean-a", "plain", 1)),
    );
    expect(found).toHaveLength(1);
    expect(found[0].key).toBe(7);
    expect(found[0].options[0]).toMatchObject({ entry: plain, quantity: 80 });
  });

  it("does not offer a replacement that is still over the limit", () => {
    // 80 g of bean B is 80/60 of its limit: not compatible either.
    const found = suggest(
      [line(1, beanA, 80)],
      resolved(sub("bean-a", "bean-b", 1)),
    );
    expect(found).toEqual([]);
  });

  it("converts the quantity with the ratio", () => {
    const found = suggest(
      [line(1, beanA, 80)],
      resolved(sub("bean-a", "bean-b", 0.5)),
    );
    expect(found[0].options[0].quantity).toBe(40);
  });

  it("proposes nothing when the portion is already compatible", () => {
    const found = suggest(
      [line(1, beanA, 10)],
      resolved(sub("bean-a", "plain")),
    );
    expect(found).toEqual([]);
  });

  it("does not offer a replacement whose content is unknown", () => {
    const unknownBean = { ...beanB, id: "mystery", thresholds: {} };
    const result = suggestReplacements({
      lines: [line(1, beanA, 80)],
      statuses,
      entries: [beanA, unknownBean],
      substitutions: resolved(sub("bean-a", "mystery")),
    });
    expect(result).toEqual([]);
  });

  it("looks for a way out of a limit of zero", () => {
    const found = suggest(
      [line(1, strictBean(), 5)],
      resolved(sub("strict", "plain")),
    );
    expect(found[0].options).toHaveLength(1);
  });

  it("does not offer a replacement whose conversion is unknown", () => {
    const piece = { ...plain, id: "piece", unit: "piece" };
    const found = suggestReplacements({
      lines: [line(1, beanA, 80)],
      statuses,
      entries: [beanA, piece],
      substitutions: resolved(sub("bean-a", "piece")),
    });
    expect(found).toEqual([]);
  });

  it("offers a replacement for an ingredient with an unknown content", () => {
    const mystery = { ...beanA, id: "mystery", thresholds: {} };
    const result = suggestReplacements({
      lines: [line(1, mystery, 10)],
      statuses,
      entries: [mystery, plain],
      substitutions: resolved(sub("mystery", "plain")),
    });
    expect(result[0].options[0].entry).toBe(plain);
  });
});

function strictBean() {
  return {
    ...beanA,
    id: "strict",
    thresholds: {
      ...beanA.thresholds,
      gos: { limitG: 0, confidence: "sourced" },
    },
  };
}
