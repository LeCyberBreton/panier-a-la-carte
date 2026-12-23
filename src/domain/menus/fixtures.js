import { noCriteria } from "../household/criteria.js";
import { recipeLabels } from "../recipes/recipeLabels.js";
import { newSlots } from "./week.js";

// Invented ingredients, people and recipes: for tests only.
const FREE = { free: true };
const known = (thresholds = {}) => ({
  fructose: FREE,
  lactose: FREE,
  sorbitol: FREE,
  mannitol: FREE,
  fructans: FREE,
  gos: FREE,
  ...thresholds,
});
const food = (id, more = {}) => ({
  id,
  origin: "catalogue",
  unit: "g",
  pieceWeightG: null,
  densityGPerMl: null,
  diets: [],
  allergens: [],
  thresholds: known(),
  ...more,
});

export const BY_ID = new Map(
  [
    food("rice"),
    food("bean", { thresholds: known({ gos: { limitG: 40 } }) }),
    food("pork", { diets: ["meat", "animal", "pork"] }),
    food("nut", { allergens: ["nuts"] }),
    food("mix", { allergens: null }),
  ].map((entry) => [entry.id, entry]),
);

export const person = (id, needs = {}) => ({
  id,
  name: id,
  coefficient: 1,
  ...noCriteria(),
  ...needs,
});

export function recipe(id, lines, more = {}) {
  const made = {
    id,
    title: id,
    servings: 1,
    meals: ["breakfast", "lunch", "snack", "dinner"],
    prepMinutes: 10,
    cookMinutes: 10,
    portable: true,
    state: "active",
    seasons: ["spring", "summer", "autumn", "winter"],
    lines: lines.map(([ingredientId, quantity]) => ({
      ingredientId,
      quantity,
      optional: false,
    })),
    ...more,
  };
  return { ...made, labels: recipeLabels(made, BY_ID) };
}

export const week = (guests = ["lou"]) => ({
  id: "w",
  startDate: "2026-12-07",
  seed: 7,
  days: {},
  slots: newSlots("2026-12-07", guests),
});
