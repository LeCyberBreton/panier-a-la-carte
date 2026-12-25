import { leftToCook } from "../../domain/menus/removeMeals.js";
import { today } from "../../domain/menus/today.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Trash2 } from "../../ui/icons/index.js";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * Asks before several meals are deleted: which ones, day by day, how many are
 * of days past, and what becomes of the meals that ate their leftovers.
 * @param {{slots: object[], ticked: number[], onConfirm: () => void,
 *   onClose: () => void}} props The slots of the week, the places of the
 *   meals ticked, and the two answers.
 */
export function ConfirmRemoval({ slots, ticked, onConfirm, onClose }) {
  const { t, day, mealShort, list } = useMenuTexts();
  const count = ticked.length;
  const meals = ticked.map((place) => slots[place]);
  const dates = [...new Set(meals.map((slot) => slot.date))];
  const past = meals.filter((slot) => slot.date < today()).length;
  const cooking = leftToCook(slots, ticked).length;
  const mealsOf = (date) =>
    list(
      meals
        .filter((slot) => slot.date === date)
        .map((slot) => mealShort(slot.meal).toLocaleLowerCase()),
    );
  return (
    <BottomSheet
      closable
      title={t("menus.removeTitle", { count })}
      onClose={onClose}
    >
      <ul>
        {dates.map((date) => (
          <li key={date}>
            {t("menus.removeLine", { day: day(date), meals: mealsOf(date) })}
          </li>
        ))}
      </ul>
      {past > 0 && <p>{t("menus.removePast", { count: past })}</p>}
      {cooking > 0 && <p>{t("menus.removeCooking", { count: cooking })}</p>}
      <p>{t("menus.removeKept")}</p>
      <Button variant="danger" wide icon={Trash2} onClick={onConfirm}>
        {t("menus.removeCount", { count })}
      </Button>
      <Button wide onClick={onClose}>
        {t("menus.cancel")}
      </Button>
    </BottomSheet>
  );
}
