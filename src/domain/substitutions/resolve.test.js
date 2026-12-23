import { describe, expect, it } from "vitest";

import { replacementQuantity } from "./convert.js";
import { noteOf, replacementsOf, resolveSubstitutions } from "./resolve.js";

const row = (from, to, extra = {}) => ({
  from,
  to,
  ratio: 1,
  role: "aromatic",
  note: { fr: "Ciselée", en: "Chopped" },
  ...extra,
});
const own = (id, fromId, toId, extra = {}) => ({
  id,
  fromId,
  toId,
  ratio: 2,
  role: "binder",
  note: "mine",
  ...extra,
});

describe("resolveSubstitutions", () => {
  it("puts the catalogue's and the user's substitutions together", () => {
    const all = resolveSubstitutions({ substitutions: [row("a", "b")] }, [
      own("c1", "a", "c"),
    ]);
    expect(all.map((s) => [s.origin, s.from, s.to])).toEqual([
      ["catalogue", "a", "b"],
      ["own", "a", "c"],
    ]);
    expect(all[1].customId).toBe("c1");
  });

  it("lets a pair of the user replace the same pair of the catalogue", () => {
    const all = resolveSubstitutions({ substitutions: [row("a", "b")] }, [
      own("c1", "a", "b"),
    ]);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ origin: "own", ratio: 2 });
  });

  it("finds the replacements of an ingredient", () => {
    const all = resolveSubstitutions(
      { substitutions: [row("a", "b"), row("b", "a")] },
      [],
    );
    expect(replacementsOf(all, "a").map((s) => s.to)).toEqual(["b"]);
  });

  it("reads a note in the language, or the only one typed", () => {
    const [catalogue, mine] = resolveSubstitutions(
      { substitutions: [row("a", "b")] },
      [own("c1", "x", "y"), own("c2", "x", "z", { note: "" })],
    ).slice(0, 3);
    expect(noteOf(catalogue, "fr")).toBe("Ciselée");
    expect(noteOf(mine, "fr")).toBe("mine");
    const none = resolveSubstitutions({ substitutions: [] }, [
      own("c2", "x", "z", { note: "" }),
    ]);
    expect(noteOf(none[0], "en")).toBeNull();
  });
});

describe("replacementQuantity", () => {
  const gram = { unit: "g", pieceWeightG: null, densityGPerMl: null };
  const egg = { unit: "piece", pieceWeightG: 50, densityGPerMl: null };
  const milk = { unit: "ml", pieceWeightG: null, densityGPerMl: 1.25 };
  const bare = { unit: "piece", pieceWeightG: null, densityGPerMl: null };

  it("goes through grams between units", () => {
    expect(replacementQuantity(gram, 100, egg, 1)).toBe(2);
    expect(replacementQuantity(egg, 2, milk, 0.5)).toBe(40);
    expect(replacementQuantity(gram, 30, gram, 0.5)).toBe(15);
  });

  it("rounds to the hundredth", () => {
    expect(replacementQuantity(gram, 10, egg, 1)).toBe(0.2);
    expect(replacementQuantity(gram, 1, milk, 1)).toBe(0.8);
    expect(replacementQuantity(gram, 1, { ...milk, densityGPerMl: 3 }, 1)).toBe(
      0.33,
    );
  });

  it("is unknown when a conversion is", () => {
    expect(replacementQuantity(bare, 1, gram, 1)).toBeNull();
    expect(replacementQuantity(gram, 1, bare, 1)).toBeNull();
  });
});
