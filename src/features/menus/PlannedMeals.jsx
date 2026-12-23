import { MEALS } from "../../domain/recipes/recipeRules.js";
import { Icon } from "../../ui/Icon.jsx";
import { MEAL_ICONS } from "./mealIcons.js";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

/**
 * The meals the household plans, for every week (MEN-32): one unticked shows
 * no more, is not filled and buys nothing, and comes back as it was. The last
 * one cannot be unticked.
 * @param {{planning: object, settings: object}} props The planning of the
 *   week and the settings repository.
 */
export function PlannedMeals({ planning, settings }) {
  const { t, meal: name } = useMenuTexts();
  const { planned } = planning.value;
  return (
    <fieldset className={styles.group}>
      <legend>{t("menus.planned")}</legend>
      {MEALS.map((meal) => {
        const on = planned.includes(meal);
        return (
          <label key={meal} className={styles.tick}>
            <input
              type="checkbox"
              checked={on}
              disabled={on && planned.length === 1}
              onChange={() =>
                planning.run(() => settings.setMealPlanned(meal, !on))
              }
            />
            <Icon glyph={MEAL_ICONS[meal]} />
            {name(meal)}
          </label>
        );
      })}
      <p className={styles.plannedHelp}>{t("menus.plannedHelp")}</p>
    </fieldset>
  );
}
