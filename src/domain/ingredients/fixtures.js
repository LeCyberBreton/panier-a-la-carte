// An invented catalogue: no real value, for tests only.
const limit = (limitG) => ({
  limitG,
  source: "test-paper",
  date: "2026-01-01",
  confidence: "sourced",
});

const SIX = ["fructose", "lactose", "sorbitol", "mannitol", "fructans", "gos"];

const base = (id, fr, en, extra = {}) => ({
  id,
  names: { fr, en },
  synonyms: { fr: [], en: [] },
  aisle: "vegetables",
  unit: "g",
  pieceWeightG: null,
  densityGPerMl: null,
  allergens: [],
  diets: [],
  saturatedFat: null,
  thresholds: {},
  confidence: "unevaluated",
  ...extra,
});

export const CATALOGUE = {
  version: "9.9.9",
  sources: [],
  ingredients: [
    base("leaf", "feuille d'essai", "test leaf", {
      synonyms: { fr: ["salade d'essai"], en: ["test salad"] },
      thresholds: Object.fromEntries(SIX.map((g) => [g, limit(10)])),
      confidence: "sourced",
    }),
    base("pod", "gousse", "test pod", {
      thresholds: { gos: limit(5) },
    }),
    base("egg-test", "œuf d'essai", "test egg"),
  ],
};

export const record = (fields) => ({
  id: "c1",
  baseId: null,
  name: null,
  aisle: null,
  unit: null,
  thresholds: {},
  createdAt: "2026-02-01T00:00:00.000Z",
  updatedAt: "2026-02-01T00:00:00.000Z",
  deletedAt: null,
  ...fields,
});
