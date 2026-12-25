import { recipeLabels } from "../recipes/recipeLabels.js";
import { guestBlocks } from "./guestBlocks.js";

// A dessert whose food group has no portion: a pot, like a yoghurt.
const POT_G = 125;

/**
 * An adult portion of a food served beside the dish, in its unit.
 * @param {object} entry The food.
 * @param {{groups: object}} nutrition The food groups of the catalogue.
 * @returns {number} The quantity: one for a food counted in pieces.
 */
export const portionOf = (entry, nutrition) =>
  entry.unit === "piece"
    ? 1
    : (nutrition.groups[entry.foodGroup]?.portionG ?? POT_G);

/**
 * Whether a portion of a food suits every guest of a slot, by the same strict
 * criteria as a recipe (2.5).
 * @param {object} entry The food.
 * @param {object} slot The slot.
 * @param {object} context byId, nutrition and people.
 * @returns {boolean} Whether nothing speaks against it.
 */
export function suitsGuests(entry, slot, context) {
  const quantity = portionOf(entry, context.nutrition);
  const made = {
    id: `extra:${entry.id}`,
    servings: 1,
    lines: [{ ingredientId: entry.id, quantity, optional: false }],
  };
  const labels = recipeLabels(made, context.byId);
  return slot.guests
    .map((id) => context.people.get(id))
    .filter(Boolean)
    .every(
      (person) =>
        guestBlocks(made, person, { ...context, labels }).length === 0,
    );
}
