import { computeVerdict } from "../verdict/verdict.js";

// The criteria keep "limit"; the verdict reads "limited".
const STATUS = {
  tolerated: "tolerated",
  moderate: "moderate",
  limit: "limited",
};

const counted = (recipe) => recipe.lines.filter((line) => !line.optional);

function allergyBlocks(person, labels) {
  if (person.allergens.length === 0 && !person.allergyOther) {
    return [];
  }
  // An allergen not given counts as present (FOY-22).
  if (labels.allergens === null) {
    return [{ code: "allergenUnknown" }];
  }
  return person.allergens
    .filter((allergen) => labels.allergens.includes(allergen))
    .map((allergen) => ({ code: "allergen", allergen }));
}

function dietBlocks(person, labels) {
  return person.diets
    .filter((diet) => labels[diet] !== true)
    .map((diet) => ({ code: labels.known ? "diet" : "dietUnknown", diet }));
}

function foodBlocks(person, recipe) {
  const ids = counted(recipe).map((line) => line.ingredientId);
  const never = person.dislikes
    .filter((dislike) => dislike.level === "never")
    .map((dislike) => dislike.ingredientId);
  return [
    ...person.triggers
      .filter((id) => ids.includes(id))
      .map((ingredientId) => ({ code: "trigger", ingredientId })),
    ...never
      .filter((id) => ids.includes(id))
      .map((ingredientId) => ({ code: "dislike", ingredientId })),
  ];
}

function fodmapBlocks(person, recipe, byId) {
  const statuses = Object.fromEntries(
    Object.entries(person.fodmap).map(([code, status]) => [
      code,
      STATUS[status],
    ]),
  );
  if (Object.values(statuses).every((status) => status === "tolerated")) {
    return [];
  }
  const lines = counted(recipe).map((line) => ({
    entry: byId.get(line.ingredientId),
    quantity: ((line.quantity ?? 0) / recipe.servings) * person.coefficient,
  }));
  // An ingredient gone from the catalogue cannot be told harmless (S19).
  if (lines.some((line) => !line.entry)) {
    return [{ code: "fodmapUnknown" }];
  }
  const { verdict, groups } = computeVerdict({ lines, statuses });
  if (verdict === "compatible") {
    return [];
  }
  if (verdict === "unevaluated") {
    return [{ code: "fodmapUnknown" }];
  }
  const over = Object.keys(groups).filter((code) => groups[code].exceeded);
  return over.map((subgroup) => ({ code: "fodmap", subgroup }));
}

/**
 * Why a recipe does not suit one guest, for the generation of the menus,
 * where every criterion is strict (2.5): allergies, diet, triggers, foods
 * "never", and FODMAP sub-groups limited or moderate, worked out on the
 * portion of the guest. An unknown is never taken as harmless.
 * @param {object} recipe The recipe.
 * @param {object} person The guest and their needs.
 * @param {{byId: Map<string, object>, labels: object}} context The
 *   ingredients, and the labels of the recipe (recipeLabels).
 * @returns {object[]} The reasons, each with a code; none when it suits.
 */
export function guestBlocks(recipe, person, { byId, labels }) {
  return [
    ...allergyBlocks(person, labels),
    ...dietBlocks(person, labels),
    ...foodBlocks(person, recipe),
    ...fodmapBlocks(person, recipe, byId),
  ].map((reason) => ({ ...reason, personId: person.id }));
}
