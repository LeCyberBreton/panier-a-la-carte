import { useId, useState } from "react";

import { AISLES } from "../../domain/shopping/aisles.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { useIngredientTexts } from "./ingredientTexts.js";
import styles from "./Ingredients.module.css";
import { readOwnIngredient } from "./readOwnIngredient.js";

const UNITS = ["g", "ml", "piece"];
const START = { name: "", aisle: "other", unit: "g", extra: "" };

function Choice({ label, value, options, onChange, text }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className={styles.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {text(option)}
          </option>
        ))}
      </select>
    </>
  );
}

function TextField({ label, value, onChange }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={styles.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
}

function Fields({ form, set }) {
  const { t } = useIngredientTexts();
  const text = (prefix) => (code) => t(`${prefix}.${code}`);
  const extra = form.unit === "ml" ? "density" : "weight";
  return (
    <>
      <TextField
        label={t("ingredients.ownSheet.name")}
        value={form.name}
        onChange={set("name")}
      />
      <Choice
        label={t("ingredients.ownSheet.aisle")}
        value={form.aisle}
        options={AISLES}
        onChange={set("aisle")}
        text={text("aisle")}
      />
      <Choice
        label={t("ingredients.ownSheet.unit")}
        value={form.unit}
        options={UNITS}
        onChange={set("unit")}
        text={text("units")}
      />
      {form.unit !== "g" && (
        <TextField
          label={t(`ingredients.ownSheet.${extra}`)}
          value={form.extra}
          onChange={set("extra")}
        />
      )}
    </>
  );
}

/**
 * The form of an ingredient of the user's own (CAT-03). It starts without any
 * limit: it stays "not evaluated" until some are typed.
 * @param {{onSave: (fields: object) => void, onClose: () => void}} props
 */
export function OwnIngredientSheet({ onSave, onClose }) {
  const { t } = useIngredientTexts();
  const [form, setForm] = useState(START);
  const [error, setError] = useState(null);

  const submit = (event) => {
    event.preventDefault();
    const result = readOwnIngredient(form);
    setError(result.error ?? null);
    if (!result.error) {
      onSave(result.fields);
    }
  };

  return (
    <BottomSheet title={t("ingredients.ownSheet.title")} onClose={onClose}>
      <form className={styles.form} onSubmit={submit}>
        <Fields
          form={form}
          set={(field) => (v) => setForm({ ...form, [field]: v })}
        />
        {error && (
          <p role="alert" className={styles.error}>
            {t(`ingredients.ownSheet.${error}`)}
          </p>
        )}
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
