import { useId, useState } from "react";

import { ROLES } from "../../domain/substitutions/roles.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Substitutions.module.css";
import { readSubstitution } from "./readSubstitution.js";

const START = { toId: "", per100: "100", role: "other", note: "" };

function Choice({ label, value, options, onChange }) {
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
        {options.map(({ code, text }) => (
          <option key={code} value={code}>
            {text}
          </option>
        ))}
      </select>
    </>
  );
}

function TextField({ label, value, onChange, numeric = false }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        inputMode={numeric ? "decimal" : "text"}
        className={styles.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
}

function Fields({ form, set, choices }) {
  const { t, name } = useIngredientTexts();
  const ingredients = [
    { code: "", text: "" },
    ...choices.map((entry) => ({ code: entry.id, text: name(entry) })),
  ];
  const roles = ROLES.map((code) => ({
    code,
    text: t(`substitutions.role.${code}`),
  }));
  return (
    <>
      <Choice
        label={t("substitutions.sheet.replacement")}
        value={form.toId}
        options={ingredients}
        onChange={set("toId")}
      />
      <TextField
        label={t("substitutions.sheet.per100")}
        value={form.per100}
        onChange={set("per100")}
        numeric
      />
      <Choice
        label={t("substitutions.sheet.role")}
        value={form.role}
        options={roles}
        onChange={set("role")}
      />
      <TextField
        label={t("substitutions.sheet.note")}
        value={form.note}
        onChange={set("note")}
      />
    </>
  );
}

/**
 * The form of a substitution of the user's own (SUB-04): what replaces the
 * ingredient, in what quantity, for what role, and how to prepare it (SUB-02).
 * @param {{entry: object, choices: object[], onSave: (fields: object) => void,
 *   onClose: () => void}} props The ingredient replaced and the ingredients
 *   that can replace it.
 */
export function SubstitutionSheet({ entry, choices, onSave, onClose }) {
  const { t, name } = useIngredientTexts();
  const [form, setForm] = useState(START);
  const [error, setError] = useState(null);
  const submit = (event) => {
    event.preventDefault();
    const result = readSubstitution(form);
    setError(result.error ?? null);
    if (!result.error) {
      onSave({ ...result.fields, fromId: entry.id });
    }
  };
  return (
    <BottomSheet
      title={t("substitutions.sheet.title", { name: name(entry) })}
      onClose={onClose}
    >
      <form className={styles.form} onSubmit={submit}>
        <Fields
          form={form}
          choices={choices}
          set={(field) => (value) => setForm({ ...form, [field]: value })}
        />
        {error && <p role="alert">{t(`substitutions.sheet.${error}`)}</p>}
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
