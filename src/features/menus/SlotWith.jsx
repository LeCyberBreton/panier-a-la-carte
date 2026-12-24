import { dependents } from "../../domain/menus/leftovers.js";
import styles from "./Slot.module.css";
import { useExtraName } from "./SlotExtras.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * What goes with the dish of a meal: its complements (M2), and the meals it is
 * also cooked for (MEN-24).
 * @param {{slots: object[], index: number,
 *   byId: Map<string, object>|undefined}} props The slots of the week, the
 *   slot, and the ingredients.
 */
export function SlotWith({ slots, index, byId }) {
  const { t, day, meal } = useMenuTexts();
  const name = useExtraName(byId);
  const { extras: all, recipeId, leftovers } = slots[index];
  const served = recipeId || leftovers ? (all ?? []) : [];
  const extras = served.filter((extra) => !extra.off);
  const meals = dependents(slots, index).map((place) =>
    t("menus.mealOfDay", {
      meal: meal(slots[place].meal),
      day: day(slots[place].date),
    }),
  );
  return (
    <>
      {extras.length > 0 && (
        <p className={styles.with}>
          {t("menus.extrasShort", { names: extras.map(name).join(", ") })}
        </p>
      )}
      {meals.length > 0 && (
        <p className={styles.with}>
          {t("menus.cookedFor", { meals: meals.join(", ") })}
        </p>
      )}
    </>
  );
}
