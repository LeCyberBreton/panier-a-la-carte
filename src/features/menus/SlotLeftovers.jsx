import { useId } from "react";

import {
  dependents,
  leftoverSources,
  servedRecipeId,
} from "../../domain/menus/leftovers.js";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

// "Lunch on Monday 7 December", for a slot of the week.
function useSlotName() {
  const { t, day, meal } = useMenuTexts();
  return (slot) =>
    t("menus.mealOfDay", { meal: meal(slot.meal), day: day(slot.date) });
}

// A slot that eats the leftovers of another: which, and how to stop.
function Eaten({ slots, index, recipeOf, set }) {
  const { t, day, meal } = useMenuTexts();
  const { from, proposed } = slots[index].leftovers;
  const recipe = recipeOf(servedRecipeId(slots, index));
  return (
    <>
      <p>
        {t("menus.leftoversOf", {
          meal: meal(slots[from].meal),
          day: day(slots[from].date),
        })}
      </p>
      <p>
        {recipe ? (
          <a href={`#/recipes/${recipe.id}`}>{recipe.title}</a>
        ) : (
          t("menus.leftoversNoRecipe")
        )}
      </p>
      {proposed && <p>{t("menus.leftoversProposed")}</p>}
      <button
        type="button"
        className={styles.button}
        onClick={() => set({ leftovers: null, state: "toFill" })}
      >
        {t("menus.stopLeftovers")}
      </button>
    </>
  );
}

// The meals before a slot whose leftovers it could eat.
function Serve({ slots, index, set }) {
  const { t } = useMenuTexts();
  const id = useId();
  const name = useSlotName();
  const sources = leftoverSources(slots, index);
  const choose = (value) =>
    value !== "" &&
    set({
      leftovers: { from: Number(value), proposed: false },
      state: "leftovers",
      recipeId: null,
    });
  return (
    <div>
      <label htmlFor={id}>{t("menus.serveLeftovers")}</label>
      <select
        id={id}
        className={styles.field}
        value=""
        onChange={(event) => choose(event.target.value)}
      >
        <option value="">{t("menus.noLeftovers")}</option>
        {sources.map((from) => (
          <option key={from} value={from}>
            {name(slots[from])}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * The leftovers of a slot (MEN-24): those it eats, the meal it could eat
 * the leftovers of, or the meals that eat its own.
 * @param {{planning: object, index: number, set: (changes: object) => void}}
 *   props The planning of the week, the slot, and how to change it.
 */
export function SlotLeftovers({ planning, index, set }) {
  const { t } = useMenuTexts();
  const name = useSlotName();
  const { slots } = planning.value.week;
  const slot = slots[index];
  const followers = dependents(slots, index);
  const serve = leftoverSources(slots, index).length > 0;
  if (slot.state === "noMeal" || slot.freeText || (!serve && !followers[0])) {
    return null;
  }
  return (
    <fieldset className={styles.group}>
      <legend>{t("menus.leftoversLegend")}</legend>
      {slot.leftovers && (
        <Eaten
          slots={slots}
          index={index}
          recipeOf={planning.recipeOf}
          set={set}
        />
      )}
      {!slot.leftovers && followers.length === 0 && (
        <Serve slots={slots} index={index} set={set} />
      )}
      {followers.length > 0 && (
        <p>
          {t("menus.cookedFor", {
            meals: followers.map((place) => name(slots[place])).join(", "),
          })}
        </p>
      )}
    </fieldset>
  );
}
