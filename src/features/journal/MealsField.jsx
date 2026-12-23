import { useTranslation } from "react-i18next";

import { MEAL_STATES } from "../../domain/journal/meals.js";
import { Field } from "../../ui/components/Field.jsx";
import { useMenuTexts } from "../menus/useMenuTexts.js";
import journal from "./Journal.module.css";
import styles from "./Linked.module.css";

const MAX_EATEN = 80;

// What was eaten in place of the planned meal (JRN-05).
function Instead({ value, onChange }) {
  const { t } = useTranslation();
  return (
    <Field label={t("journal.meals.instead")}>
      {(ids) => (
        <input
          {...ids}
          value={value}
          maxLength={MAX_EATEN}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

// One planned meal: eaten, skipped or changed, and what was eaten instead.
function MealRow({ meal, onChange }) {
  const { t, day, meal: mealName } = useMenuTexts();
  const name = `meal-${meal.date}-${meal.meal}`;
  return (
    <fieldset className={journal.scale}>
      <legend>
        {t("menus.mealOfDay", {
          meal: mealName(meal.meal),
          day: day(meal.date),
        })}
        {" : "}
        {meal.name}
      </legend>
      <div className={journal.chips}>
        {MEAL_STATES.map((state) => (
          <label key={state} className={journal.chip}>
            <input
              type="radio"
              name={name}
              checked={meal.state === state}
              onChange={() => onChange({ state })}
            />
            <span>{t(`journal.meals.${state}`)}</span>
          </label>
        ))}
      </div>
      {meal.state === "changed" && (
        <Instead value={meal.eaten} onChange={(eaten) => onChange({ eaten })} />
      )}
    </fieldset>
  );
}

/**
 * The meals planned in the 24 hours before the entry, each to confirm: eaten
 * (marked from the start), skipped, or changed (JRN-04, JRN-05, J6).
 * @param {{meals: object[], onChange: (meals: object[]) => void}} props
 */
export function MealsField({ meals, onChange }) {
  const { t } = useTranslation();
  if (meals.length === 0) {
    return null;
  }
  return (
    <fieldset className={styles.meals}>
      <legend>{t("journal.meals.title")}</legend>
      <p className={journal.hint}>{t("journal.meals.hint")}</p>
      {meals.map((meal, index) => (
        <MealRow
          key={`${meal.date}-${meal.meal}`}
          meal={meal}
          onChange={(change) =>
            onChange(
              meals.map((item, place) =>
                place === index ? { ...item, ...change } : item,
              ),
            )
          }
        />
      ))}
    </fieldset>
  );
}
