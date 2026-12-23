import { describe, expect, it } from "vitest";

import {
  beanA,
  beanB,
  egg,
  line,
  LIMITED,
  milk,
  mystery,
  plain,
  strict,
} from "./fixtures.js";
import { computeVerdict } from "./verdict.js";

const verdict = (lines, statuses = LIMITED, moderateFactor) =>
  computeVerdict({ lines, statuses, moderateFactor });

describe("computeVerdict: compatible", () => {
  it("accepts a meal under every limit, and says how much is used", () => {
    const result = verdict([line(beanA, 20), line(plain, 300)]);
    expect(result.verdict).toBe("compatible");
    expect(result.groups.gos).toMatchObject({
      ceiling: 1,
      sum: 0.5,
      exceeded: false,
    });
  });

  it("accepts a limit reached exactly, despite rounding errors", () => {
    const third = [
      line(beanA, 40 / 3),
      line(beanA, 40 / 3),
      line(beanA, 40 / 3),
    ];
    expect(verdict(third).verdict).toBe("compatible");
    expect(verdict([line(beanA, 40)]).verdict).toBe("compatible");
    expect(verdict([line(beanA, 40.4)]).verdict).toBe("adjust");
  });

  it("accepts an empty meal, and anything for a person who tolerates all", () => {
    expect(verdict([]).verdict).toBe("compatible");
    expect(verdict([line(strict, 10)], {}).verdict).toBe("compatible");
    expect(verdict([line(strict, 10)], {}).groups).toEqual({});
  });
});

describe("computeVerdict: the sum of the ratios (CAT, 2.6)", () => {
  it("signals two ingredients that are each under their limit but not together", () => {
    const lines = [line(beanA, 30), line(beanB, 30)];
    expect(
      lines.every(
        ({ entry, quantity }) => quantity < entry.thresholds.gos.limitG,
      ),
    ).toBe(true);
    const result = verdict(lines);
    expect(result.verdict).toBe("adjust");
    expect(result.groups.gos.sum).toBeCloseTo(1.25);
    expect(result.groups.gos.contributions.map(({ id }) => id)).toEqual([
      "bean-a",
      "bean-b",
    ]);
  });

  it("converts pieces and liquids before adding", () => {
    const result = verdict([line(egg, 2), line(milk, 50)]);
    expect(result.groups.gos.sum).toBe(2);
    expect(result.groups.lactose.sum).toBeCloseTo(0.5);
  });

  it("orders the contributions, the largest first", () => {
    const { groups } = verdict([line(beanB, 30), line(beanA, 30)]);
    expect(groups.gos.contributions.map(({ id }) => id)).toEqual([
      "bean-a",
      "bean-b",
    ]);
  });
});

describe("computeVerdict: the status of the person", () => {
  it("lets a moderate sub-group reach twice the limit, or the factor chosen", () => {
    const meal = [line(beanA, 70)];
    expect(verdict(meal, { gos: "limited" }).verdict).toBe("adjust");
    expect(verdict(meal, { gos: "moderate" }).verdict).toBe("compatible");
    expect(verdict([line(beanA, 90)], { gos: "moderate" }).verdict).toBe(
      "adjust",
    );
    expect(verdict([line(beanA, 90)], { gos: "moderate" }, 3).verdict).toBe(
      "compatible",
    );
  });

  it("looks only at the sub-groups that the person limits", () => {
    const { groups } = verdict([line(beanA, 500)], { lactose: "limited" });
    expect(Object.keys(groups)).toEqual(["lactose"]);
  });
});

describe("computeVerdict: adjustable or not", () => {
  it("is to adjust when lowering a quantity would be enough", () => {
    expect(verdict([line(beanA, 100)]).verdict).toBe("adjust");
  });

  it("is incompatible when an ingredient at fault has a limit of zero", () => {
    const result = verdict([line(strict, 5), line(beanA, 20)]);
    expect(result.verdict).toBe("incompatible");
    expect(result.groups.gos.sum).toBe(Infinity);
    expect(result.groups.gos.contributions[0]).toEqual({
      id: "strict",
      ratio: Infinity,
    });
  });

  it("does not mind a limit of zero for a sub-group that is tolerated", () => {
    expect(verdict([line(strict, 5)], { lactose: "limited" }).verdict).toBe(
      "compatible",
    );
  });
});

describe("computeVerdict: unevaluated", () => {
  it("never counts an unknown content as harmless", () => {
    const result = verdict([line(beanA, 10), line(mystery, 10)], {
      lactose: "limited",
    });
    expect(result.verdict).toBe("unevaluated");
    expect(result.groups.lactose.unknown).toEqual([
      { id: "mystery", reason: "limit" },
    ]);
  });

  it("says when a quantity could not be converted", () => {
    const bare = { ...egg, pieceWeightG: null };
    const result = verdict([line(bare, 2)], { gos: "limited" });
    expect(result.verdict).toBe("unevaluated");
    expect(result.groups.gos.unknown).toEqual([
      { id: "egg", reason: "conversion" },
    ]);
  });

  it("ignores an unknown content of a sub-group the person tolerates", () => {
    expect(verdict([line(mystery, 10)], { gos: "limited" }).verdict).toBe(
      "compatible",
    );
    expect(verdict([line(mystery, 10)], { gos: "tolerated" }).verdict).toBe(
      "compatible",
    );
  });

  it("keeps an excess that is already known, whatever is unknown", () => {
    const lines = [line(beanA, 100), line(mystery, 10)];
    const result = verdict(lines, { gos: "limited", lactose: "limited" });
    expect(result.verdict).toBe("adjust");
    expect(result.groups.lactose.unknown).toHaveLength(1);
  });
});
