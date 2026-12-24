import { MEALS } from "../../../domain/recipes/recipeRules.js";
import { Card } from "../../../ui/components/Card.jsx";
import { useMenuTexts } from "../useMenuTexts.js";
import styles from "./First.module.css";

/**
 * Which meals to plan (MEN-32), in large boxes; the last one stays (A14).
 * @param {{meals: string[], onChange: (meals: string[]) => void}} props
 */
export function WhichMeals({ meals, onChange }) {
  const { t } = useMenuTexts();
  const toggle = (meal) =>
    onChange(
      MEALS.filter((m) =>
        m === meal ? !meals.includes(m) : meals.includes(m),
      ),
    );
  return (
    <Card as="fieldset" className={styles.question}>
      <legend className={styles.legend}>{t("menus.first.whichMeals")}</legend>
      <div className={styles.meals}>
        {MEALS.map((meal) => {
          const on = meals.includes(meal);
          return (
            <label key={meal} className={styles.meal}>
              <input
                type="checkbox"
                checked={on}
                disabled={on && meals.length === 1}
                onChange={() => toggle(meal)}
              />
              {t(`menus.first.meal.${meal}`)}
            </label>
          );
        })}
      </div>
    </Card>
  );
}
