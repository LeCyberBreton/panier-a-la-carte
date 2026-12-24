import { servedRecipeId } from "../../domain/menus/leftovers.js";
import { guestsToCheck, manualCheck } from "../../domain/menus/manualCheck.js";
import { slotLimits } from "../../domain/menus/limits.js";
import { tooLong } from "../../domain/menus/slotBlocks.js";
import { useMenuTexts } from "./useMenuTexts.js";
import { useWatchPart } from "./useWatchPart.js";

// Who the recipe of a slot no longer suits (2.2, "Choix manuel"), by name,
// and whether it is out of season.
function reviewOf(found, slot, week, index, context) {
  if (!found || !context || slot.leftovers) {
    return { toCheck: [], season: false };
  }
  const check = manualCheck(found, week, index, context);
  return {
    toCheck: guestsToCheck(check)
      .map((id) => context.people.get(id)?.name)
      .filter(Boolean),
    season: check.notes.some((note) => note.code === "season"),
  };
}

// The dish in a few words; null when there is one to choose.
function dishOf(t, slot, recipe) {
  if (slot.freeText) {
    return slot.freeText;
  }
  if (slot.leftovers) {
    return recipe
      ? t("menus.leftoversShort", { title: recipe.title })
      : t("menus.leftoversLegend");
  }
  return slot.recipeId ? (recipe?.title ?? t("menus.recipeGone")) : null;
}

/**
 * What the line of a meal says (A15): its dish, or that there is none; then,
 * only when there is something to know, a picnic, a dish now too long
 * (MEN-07) or out of season, a food to watch (JRN-36), and who to check for
 * (SIM-19). The rest is on the screen of the meal.
 * @param {{slot: object, week: object, planning: object}} props The slot, its
 *   week, and what the planning knows.
 * @returns {{dish: string|null, none: boolean, notes: string[],
 *   toCheck: string[]}} The dish, null when there is one to choose, whether
 *   there is no meal, the notes, and the names of the guests to check for.
 */
export function useSlotLine({ slot, week, planning }) {
  const { t } = useMenuTexts();
  const { value, recipeOf, context } = planning;
  const index = week.slots.indexOf(slot);
  const recipe = recipeOf(servedRecipeId(week.slots, index));
  const watch = useWatchPart(slot, recipe, planning);
  if (slot.state === "noMeal") {
    return { dish: t("menus.noMeal"), none: true, notes: [], toCheck: [] };
  }
  const cooked = slot.freeText ? undefined : recipe;
  const review = reviewOf(cooked, slot, week, index, context);
  const limits = slotLimits(value.limits, week, slot);
  const long = cooked && !slot.leftovers && tooLong(cooked, limits);
  const notes = [
    slot.picnic && t("menus.picnic"),
    long && t("menus.tooLong"),
    review.season && t("menus.check.season"),
    cooked && watch,
  ];
  return {
    dish: dishOf(t, slot, cooked),
    none: false,
    notes: notes.filter(Boolean),
    toCheck: review.toCheck,
  };
}
