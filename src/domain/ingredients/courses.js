import { SEASONS } from "../recipes/recipeRules.js";

// The types of a cheese (MEN-35): how it is made, and the milk. The same
// codes as scripts/catalogue_course_checks.py.
export const CHEESE_PASTES = ["soft", "hard", "blue"];
export const CHEESE_MILKS = ["cow", "goat", "sheep"];
export const CHEESE_TYPES = [...CHEESE_PASTES, ...CHEESE_MILKS];

// What a food of the user's own can be (CAT-08), with its food group for the
// balance of the week; a dessert that is none of these has no group.
const GROUP_OF = {
  cheese: "cheese",
  fruit: "fruit",
  yoghurt: "yoghurt",
  dessert: null,
};
export const OWN_CATEGORIES = Object.keys(GROUP_OF);

/**
 * How a food of the user's own is served, from its category.
 * @param {{category?: string|null, cheeseTypes?: string[]}} record The food.
 * @returns {{foodGroup: string|null, course: {kind: "cheese"|"dessert",
 *   types: string[], seasons: string[]}|null}} Its food group, and what it is
 *   after the dish: nothing without a category.
 */
export function ownCourse({ category, cheeseTypes }) {
  if (!OWN_CATEGORIES.includes(category)) {
    return { foodGroup: null, course: null };
  }
  const cheese = category === "cheese";
  return {
    foodGroup: GROUP_OF[category],
    course: {
      kind: cheese ? "cheese" : "dessert",
      types: cheese ? (cheeseTypes ?? []) : [],
      seasons: SEASONS,
    },
  };
}
