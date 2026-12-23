import { alternatives } from "../../domain/menus/alternatives.js";
import { isClear, manualCheck } from "../../domain/menus/manualCheck.js";
import { CheckList } from "./CheckList.jsx";
import styles from "./Menus.module.css";
import { RecipePicker } from "./RecipePicker.jsx";
import { SlotCauses } from "./SlotCauses.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

// What to check again about the recipe of a slot: its guests, its times
// (MEN-07), the week (2.2).
function Recheck({ check, context }) {
  const { t } = useMenuTexts();
  if (isClear(check)) {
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

// The recipe in the slot: open it, lock it, or take it out (MEN-21).
function Chosen({ slot, recipe, check, context, set }) {
  const { t } = useMenuTexts();
  return (
    <>
      <p>
        {recipe ? (
          <a href={`#/recipes/${recipe.id}`}>{recipe.title}</a>
        ) : (
          t("menus.recipeGone")
        )}
      </p>
      {recipe?.state === "toTry" && <p>{t("menus.toTryNote")}</p>}
      {check && <Recheck check={check} context={context} />}
      <label className={styles.tick}>
        <input
          type="checkbox"
          checked={slot.state === "locked"}
          onChange={() =>
            set({ state: slot.state === "locked" ? "proposed" : "locked" })
          }
        />
        {t("menus.lock")}
      </label>
      <button
        type="button"
        className={styles.button}
        onClick={() => set({ recipeId: null, state: "toFill" })}
      >
        {t("menus.takeOut")}
      </button>
    </>
  );
}

// Three other recipes that fit (MEN-22).
function Others({ found, set }) {
  const { t } = useMenuTexts();
  if (found.length === 0) {
    return null;
  }
  return (
    <ul className={styles.choices} aria-label={t("menus.others")}>
      {found.map((recipe) => (
        <li key={recipe.id}>
          <button
            type="button"
            className={styles.button}
            onClick={() => set({ recipeId: recipe.id, state: "proposed" })}
          >
            {t("menus.choose", { title: recipe.title })}
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * The recipe of a slot: the one chosen, three others, or why none fits
 * (MEN-21, MEN-22, MEN-25). A slot with no meal, a free meal or leftovers
 * has none.
 * @param {{planning: object, index: number, set: (changes: object) => void,
 *   pick?: string|null}} props The planning of the week, the slot, how to
 *   change it, and a recipe brought from its sheet to choose by hand.
 */
export function SlotRecipe({ planning, index, set, pick }) {
  const { t } = useMenuTexts();
  const { value, context, recipeOf } = planning;
  const { week } = value;
  const slot = week.slots[index];
  if (slot.state === "noMeal" || slot.freeText || slot.leftovers || !context) {
    return null;
  }
  const recipe = recipeOf(slot.recipeId);
  const found = alternatives(week, index, context);
  return (
    <fieldset className={styles.group}>
      <legend>{t("menus.recipe")}</legend>
      {slot.recipeId && (
        <Chosen
          slot={slot}
          recipe={recipe}
          check={recipe && manualCheck(recipe, week, index, context)}
          context={context}
          set={set}
        />
      )}
      {!slot.recipeId && found.length > 0 && <p>{t("menus.pick")}</p>}
      {!slot.recipeId && found.length === 0 && (
        <SlotCauses week={week} index={index} context={context} />
      )}
      <Others found={found} set={set} />
      <RecipePicker {...{ week, index, context, set, pick }} />
    </fieldset>
  );
}
