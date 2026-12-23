import { useId, useState } from "react";

import { parseLimit } from "../../domain/ingredients/subgroups.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { useIngredientTexts } from "./ingredientTexts.js";
import styles from "./Ingredients.module.css";

// What the field starts with: the limit now in force, if it is a quantity.
const startText = (limit, format) =>
  limit && !limit.free ? format.format(limit.limitG) : "";

function useLimitForm(entry, subgroup, onSave) {
  const { format } = useIngredientTexts();
  const limit = entry.thresholds[subgroup];
  const [text, setText] = useState(() => startText(limit, format));
  const [free, setFree] = useState(Boolean(limit?.free));
  const [invalid, setInvalid] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    const quantity = parseLimit(text);
    if (!free && quantity === null) {
      setInvalid(true);
      return;
    }
    onSave(free ? { free: true } : { limitG: quantity });
  };
  return { text, setText, free, setFree, invalid: invalid && !free, submit };
}

function Fields({ form }) {
  const { t } = useIngredientTexts();
  const fieldId = useId();
  return (
    <>
      <label htmlFor={fieldId}>{t("ingredients.limitSheet.field")}</label>
      <input
        id={fieldId}
        className={styles.field}
        inputMode="decimal"
        value={form.text}
        disabled={form.free}
        onChange={(event) => form.setText(event.target.value)}
      />
      <label className={styles.tick}>
        <input
          type="checkbox"
          checked={form.free}
          onChange={(event) => form.setFree(event.target.checked)}
        />
        {t("ingredients.limitSheet.free")}
      </label>
      {form.invalid && (
        <p role="alert" className={styles.error}>
          {t("ingredients.limitSheet.error")}
        </p>
      )}
    </>
  );
}

/**
 * Asks for the largest quantity of a sub-group in a serving, or that there is
 * no limit (CAT-04).
 * @param {{entry: object, subgroup: string, onSave: (value: object) => void,
 *   onClose: () => void}} props The ingredient, the sub-group, and what to do.
 */
export function LimitSheet({ entry, subgroup, onSave, onClose }) {
  const texts = useIngredientTexts();
  const { t } = texts;
  const form = useLimitForm(entry, subgroup, onSave);
  const title = t("ingredients.limitSheet.title", {
    group: texts.group(subgroup),
    name: texts.name(entry),
  });
  return (
    <BottomSheet title={title} onClose={onClose}>
      <form className={styles.form} onSubmit={form.submit}>
        <Fields form={form} />
        <div className={styles.actions}>
          <button type="submit" className={styles.button}>
            {t("ingredients.save")}
          </button>
          <button type="button" className={styles.button} onClick={onClose}>
            {t("ingredients.cancel")}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
