import { servedRecipeId } from "../../domain/menus/leftovers.js";
import { mealAmount } from "../../domain/menus/mealAmount.js";
import { isClear, manualCheck } from "../../domain/menus/manualCheck.js";
import { recipeAddress } from "../../domain/recipes/recipeAddress.js";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { Card } from "../../ui/components/Card.jsx";
import { BookOpen, Trash2 } from "../../ui/icons/index.js";
import { CheckList } from "./CheckList.jsx";
import styles from "./Slot.module.css";
import { SlotWith } from "./SlotWith.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

// What to check again about the recipe of a slot: its guests, its times
// (MEN-07), the week (2.2).
function Recheck({ recipe, week, index, context }) {
  const { t } = useMenuTexts();
  const check = recipe && context && manualCheck(recipe, week, index, context);
  if (!check || isClear(check)) {
    return null;
  }
  const reasons = [...check.refused, ...check.confirm, ...check.notes];
  return (
    <div role="status">
      <p>{t("menus.recheckTitle")}</p>
      <CheckList reasons={reasons} context={context} />
    </div>
  );
}

// Where the leftovers of a meal come from.
function Source({ slots, leftovers }) {
  const { t, day, meal } = useMenuTexts();
  const from = slots[leftovers.from];
  return (
    <p className={styles.with}>
      {t("menus.leftoversOf", { meal: meal(from.meal), day: day(from.date) })}
      {leftovers.proposed && ` · ${t("menus.leftoversProposed")}`}
    </p>
  );
}

// What takes the dish out of a slot, whatever it is (MEN-21, MEN-24, MEN-27).
function emptied({ freeText, leftovers }) {
  if (freeText) {
    return { freeText: "" };
  }
  return leftovers
    ? { leftovers: null, state: "toFill" }
    : { recipeId: null, state: "toFill" };
}

/**
 * The dish of a meal, in large, with two actions: its recipe, and to take it
 * out (A15). Under it, what goes with it and what to check again. A free
 * meal has no recipe; leftovers show that of the meal they come from.
 * @param {{planning: object, index: number,
 *   set: (changes: object) => void}} props The planning of the week, the slot
 *   and how to change it.
 */
export function SlotDish({ planning, index, set }) {
  const { t } = useMenuTexts();
  const { value, context, recipeOf } = planning;
  const { slots } = value.week;
  const slot = slots[index];
  const { freeText, leftovers } = slot;
  const recipe = freeText ? undefined : recipeOf(servedRecipeId(slots, index));
  const missing = leftovers ? "menus.leftoversNoRecipe" : "menus.recipeGone";
  const cooked = !freeText && !leftovers;
  const amount = mealAmount(slots, index, value.everyone);
  return (
    <Card as="section" className={styles.card}>
      <h2 className={styles.dish}>{freeText || recipe?.title || t(missing)}</h2>
      {!freeText && leftovers && <Source {...{ slots, leftovers }} />}
      {!freeText && <SlotWith {...{ slots, index }} byId={context?.byId} />}
      {recipe?.state === "toTry" && <p>{t("menus.toTryNote")}</p>}
      {cooked && <Recheck {...{ recipe, index, context }} week={value.week} />}
      <div className={styles.actions}>
        {recipe && (
          <ButtonLink icon={BookOpen} href={recipeAddress(recipe.id, amount)}>
            {t("menus.recipe")}
          </ButtonLink>
        )}
        <Button wide icon={Trash2} onClick={() => set(emptied(slot))}>
          {t("menus.takeOut")}
        </Button>
      </div>
    </Card>
  );
}
