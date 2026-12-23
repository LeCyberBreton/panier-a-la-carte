import { servedRecipeId } from "../../domain/menus/leftovers.js";
import { guestsToCheck, manualCheck } from "../../domain/menus/manualCheck.js";
import { slotLimits } from "../../domain/menus/limits.js";
import { tooLong } from "../../domain/menus/slotBlocks.js";
import { useExtraName } from "./SlotExtras.jsx";
import { SlotVerdict } from "./SlotVerdict.jsx";
import { useMenuTexts } from "./useMenuTexts.js";
import { useWatchPart } from "./useWatchPart.js";

// The recipe of a slot, and what to know about it: locked, to try, or now
// longer than the slot allows (MEN-07, MEN-21, R4). Who to check for is said
// apart, as the verdict of the meal (SlotVerdict).
function recipeParts(t, slot, recipe, limits, review) {
  if (slot.leftovers) {
    return [
      t("menus.leftoversShort", {
        title: recipe?.title ?? t("menus.toFill"),
      }),
    ];
  }
  if (!slot.recipeId) {
    return [slot.freeText || t("menus.toFill")];
  }
  return [
    recipe ? recipe.title : t("menus.recipeGone"),
    slot.state === "locked" && t("menus.locked"),
    recipe?.state === "toTry" && t("menus.toTry"),
    recipe && tooLong(recipe, limits) && t("menus.tooLong"),
    review.season && t("menus.check.season"),
  ];
}

// Who the recipe of a slot no longer suits (2.2, "Choix manuel"), by name,
// and whether it is out of season.
function reviewOf(found, slot, week, index, context) {
  if (!found || !context || slot.leftovers) return {};
  const check = manualCheck(found, week, index, context);
  return {
    toCheck: guestsToCheck(check).map((id) => context.people.get(id)?.name),
    season: check.notes.some((note) => note.code === "season"),
  };
}

/**
 * What a slot holds, in a few words: no meal, its recipe or free meal, its
 * leftovers, its complements, its guests, a picnic, times of its own; under
 * it, the verdict of its recipe for its guests.
 * @param {{slot: object, week: object, planning: object}} props The slot, its
 *   week, and what the planning knows.
 */
export function SlotSummary({ slot, week, planning }) {
  const { t } = useMenuTexts();
  const { value, recipeOf, context } = planning;
  const name = useExtraName(context?.byId);
  const extras = (slot.extras ?? []).filter((extra) => !extra.off);
  const people = new Set(value.everyone.map((person) => person.id));
  const limits = slotLimits(value.limits, week, slot);
  const index = week.slots.indexOf(slot);
  const recipe = recipeOf(servedRecipeId(week.slots, index));
  const watch = useWatchPart(slot, recipe, planning);
  const review = reviewOf(recipe, slot, week, index, context);
  const parts =
    slot.state === "noMeal"
      ? [t("menus.noMeal")]
      : [
          ...recipeParts(t, slot, recipe, limits, review),
          watch,
          extras.length > 0 &&
            t("menus.extrasShort", { names: extras.map(name).join(", ") }),
          t("menus.guests", {
            count: slot.guests.filter((id) => people.has(id)).length,
          }),
          slot.picnic && t("menus.picnic"),
          slot.limits && t("menus.ownLimits"),
        ];
  const judged = slot.state !== "noMeal" && review.toCheck;
  return (
    <>
      <span>{parts.filter(Boolean).join(" · ")}</span>
      {judged && <SlotVerdict names={review.toCheck.filter(Boolean)} />}
    </>
  );
}
