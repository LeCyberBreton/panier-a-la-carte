import { useId } from "react";

import { IconAction } from "../../ui/components/IconAction.jsx";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import { Tick } from "./RecipeFields.jsx";
import styles from "./Recipes.module.css";

/**
 * One ingredient of a recipe form: its quantity, with the weight to give
 * (dry, drained…), whether it may be left out, and the way to remove it.
 * @param {{line: object, name: string, entry: object|undefined,
 *   onChange: (changes: object) => void, onRemove: () => void}} props
 */
export function RecipeLine({ line, name, entry, onChange, onRemove }) {
  const { t, weighed } = useIngredientTexts();
  const hint = entry ? weighed(entry) : null;
  const hintId = useId();
  const unit = t(`unitNames.${line.unit}`);
  return (
    <li className={styles.line}>
      <span className={styles.name}>
        {name}
        {hint && (
          <small id={hintId} className={styles.detail}>
            {hint}
          </small>
        )}
      </span>
      <input
        className={`${styles.field} ${styles.quantity}`}
        inputMode="decimal"
        aria-label={t("recipes.form.quantity", { name, unit })}
        aria-describedby={hint ? hintId : undefined}
        value={line.quantity}
        onChange={(event) => onChange({ quantity: event.target.value })}
      />
      <span>{unit}</span>
      <Tick
        label={t("recipes.form.optional")}
        checked={line.optional}
        onChange={(optional) => onChange({ optional })}
      />
      <IconAction
        kind="remove"
        label={t("recipes.form.removeLine", { name })}
        onClick={onRemove}
      />
    </li>
  );
}
