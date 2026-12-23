// Invented ingredients with invented limits: for tests only.
const limit = (limitG) => ({ limitG, confidence: "sourced" });
const FREE = { free: true, confidence: "sourced" };

const ingredient = (id, unit, thresholds, extra = {}) => ({
  id,
  unit,
  pieceWeightG: null,
  densityGPerMl: null,
  thresholds,
  ...extra,
});

// Every sub-group is known, so that a verdict is never "unevaluated" by it.
const all = (values) => ({
  fructose: FREE,
  lactose: FREE,
  sorbitol: FREE,
  mannitol: FREE,
  fructans: FREE,
  gos: FREE,
  ...values,
});

export const LIMITED = {
  fructose: "limited",
  lactose: "limited",
  sorbitol: "limited",
  mannitol: "limited",
  fructans: "limited",
  gos: "limited",
};

export const plain = ingredient("plain", "g", all({}));
export const beanA = ingredient("bean-a", "g", all({ gos: limit(40) }));
export const beanB = ingredient("bean-b", "g", all({ gos: limit(60) }));
export const strict = ingredient("strict", "g", all({ gos: limit(0) }));
export const mystery = ingredient("mystery", "g", { gos: limit(40) });
export const egg = ingredient("egg", "piece", all({ gos: limit(50) }), {
  pieceWeightG: 50,
});
export const milk = ingredient("milk", "ml", all({ lactose: limit(120) }), {
  densityGPerMl: 1.2,
});
export const bareEgg = ingredient("bare-egg", "piece", all({ gos: limit(50) }));

export const line = (entry, quantity) => ({ entry, quantity });
