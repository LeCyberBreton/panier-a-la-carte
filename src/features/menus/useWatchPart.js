import { watchedIn } from "../../domain/journal/watch.js";
import { useExtraName } from "./SlotExtras.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * What to say of the foods of a slot that a guest keeps "to watch" (JRN-36):
 * each food with who watches it. It signals; nothing is left out of the menu
 * because of it. Nothing when the landmarks are turned off (J10).
 * @param {object} slot The slot.
 * @param {object|undefined} recipe The recipe it serves.
 * @param {{value: object, context: object|null}} planning What the planning
 *   knows.
 * @returns {string|false} The words, or false when there is nothing to say.
 */
export function useWatchPart(slot, recipe, { value, context }) {
  const { t } = useMenuTexts();
  const name = useExtraName(context?.byId);
  if (!value.landmarks || !recipe || !context) {
    return false;
  }
  const guests = value.everyone.filter(({ id }) => slot.guests.includes(id));
  const found = watchedIn(
    guests,
    recipe.lines.map((line) => line.ingredientId),
  );
  const foods = found.flatMap(({ person, ingredientIds }) =>
    ingredientIds.map((id) => `${name({ ingredientId: id })} (${person})`),
  );
  return foods.length > 0 && t("menus.watch", { foods: foods.join(", ") });
}
