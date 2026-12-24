import { icon } from "./draw.js";

// Verdicts: a different outline for each, so that the shape speaks as much as
// the colour and the word (ACC-03).
export const VerdictCompatible = /* @__PURE__ */ icon(
  "verdict-compatible",
  "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  "m8 12.4 2.8 2.8L16.2 9.6",
);
export const VerdictAdjust = /* @__PURE__ */ icon(
  "verdict-adjust",
  "M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  "M12 9.5v4",
  "M12 17h.01",
);
export const VerdictIncompatible = /* @__PURE__ */ icon(
  "verdict-incompatible",
  "M8.3 2.5h7.4l5.8 5.8v7.4l-5.8 5.8H8.3l-5.8-5.8V8.3Z",
  "m9.2 9.2 5.6 5.6",
  "m14.8 9.2-5.6 5.6",
);
export const VerdictUnevaluated = /* @__PURE__ */ icon(
  "verdict-unevaluated",
  "M10.4 3.1a9 9 0 0 1 3.2 0",
  "M17.7 5.1a9 9 0 0 1 1.6 2.4",
  "M20.9 10.4a9 9 0 0 1 0 3.2",
  "M18.9 17.7a9 9 0 0 1-2.4 1.6",
  "M13.6 20.9a9 9 0 0 1-3.2 0",
  "M6.3 18.9a9 9 0 0 1-1.6-2.4",
  "M3.1 13.6a9 9 0 0 1 0-3.2",
  "M5.1 6.3a9 9 0 0 1 2.4-1.6",
  "M9.6 9.6a2.5 2.5 0 0 1 4.8 1c0 1.6-2.4 2-2.4 3.4",
  "M12 17h.01",
);

// Marks of a recipe.
export const RecipeProject = /* @__PURE__ */ icon(
  "recipe-project",
  "M7 14.5h10v5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z",
  "M7 14.5a4 4 0 0 1-1.2-7.8 5 5 0 0 1 9.4-1.6 4 4 0 0 1 1.8 9.4",
  "M7 17.5h10",
);
export const RecipeToTry = /* @__PURE__ */ icon(
  "recipe-to-try",
  "M10.5 13.5v8",
  "M10.5 13.5c-2.5 0-4-2-4-5s1.5-5.5 4-5.5 4 2.5 4 5.5-1.5 5-4 5Z",
  "m18.5 2.5.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z",
);
export const RecipeSuspended = /* @__PURE__ */ icon(
  "recipe-suspended",
  "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  "M10 9v6",
  "M14 9v6",
);

// A store, whatever its name.
export const Store = /* @__PURE__ */ icon(
  "store",
  "M3 9.5 4.6 4h14.8L21 9.5",
  "M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0",
  "M5 12v8.5h14V12",
  "M10 20.5v-5h4v5",
);

// Someone at the table, shown filled, as many as there are people.
export const Person = /* @__PURE__ */ icon(
  "person",
  "M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z",
  "M3.5 21a8.5 7.5 0 0 1 17 0Z",
);
