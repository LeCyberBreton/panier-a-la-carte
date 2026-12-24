import { useId } from "react";

import { dependents, leftoverSources } from "../../domain/menus/leftovers.js";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * The meals before a slot whose leftovers it could eat (MEN-24). Nothing for
 * a slot that already eats some, or that feeds another meal.
 * @param {{slots: object[], index: number,
 *   set: (changes: object) => void}} props The slots of the week, the slot,
 *   and how to change it.
 */
export function SlotLeftovers({ slots, index, set }) {
  const { t, day, meal } = useMenuTexts();
  const id = useId();
  const slot = slots[index];
  const sources = leftoverSources(slots, index);
  const fed = slot.leftovers || dependents(slots, index).length > 0;
  if (slot.freeText || fed || sources.length === 0) {
    return null;
  }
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
            {t("menus.mealOfDay", {
              meal: meal(slots[from].meal),
              day: day(slots[from].date),
            })}
          </option>
        ))}
      </select>
    </div>
  );
}
