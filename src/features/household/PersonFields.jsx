import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  AGE_BANDS,
  PERSON_KINDS,
  isCoefficient,
} from "../../domain/household/people.js";
import styles from "../shopping/Shopping.module.css";

function Choice({ label, value, options, onChange }) {
  const id = useId();
  return (
    <div className={styles.wide}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <select
        id={id}
        className={styles.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([code, text]) => (
          <option key={code} value={code}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

// The portion, kept as soon as it is valid; a wrong value is said, not kept.
function Coefficient({ person, onChange }) {
  const { t } = useTranslation();
  const id = useId();
  const [text, setText] = useState(String(person.coefficient));
  const value = Number(text.replace(",", "."));
  const valid = text.trim() !== "" && isCoefficient(value);
  return (
    <div className={styles.wide}>
      <label htmlFor={id} className={styles.label}>
        {t("household.people.coefficient")}
      </label>
      <input
        id={id}
        className={styles.field}
        inputMode="decimal"
        value={text}
        aria-invalid={!valid}
        onChange={(event) => {
          setText(event.target.value);
          const next = Number(event.target.value.replace(",", "."));
          if (isCoefficient(next)) {
            onChange(next);
          }
        }}
      />
      {!valid && (
        <p role="alert" className={styles.error}>
          {t("household.people.badCoefficient")}
        </p>
      )}
    </div>
  );
}

/**
 * The kind, age band and portion of a person (FOY-02, FOY-03). A new age
 * band proposes its portion again, which shows in the field.
 * @param {{person: object, actions: object}} props The person, and the
 *   changes that can be made to it.
 */
export function PersonFields({ person, actions }) {
  const { t } = useTranslation();
  const label = (group, code) => t(`household.people.${group}.${code}`);
  return (
    <>
      <Choice
        label={t("household.people.kindLabel")}
        value={person.kind}
        options={PERSON_KINDS.map((code) => [code, label("kind", code)])}
        onChange={actions.setKind}
      />
      <Choice
        label={t("household.people.ageBandLabel")}
        value={person.ageBand}
        options={AGE_BANDS.map((code) => [code, label("ageBand", code)])}
        onChange={actions.setAgeBand}
      />
      <Coefficient
        key={`${person.ageBand}-${person.coefficient}`}
        person={person}
        onChange={actions.setCoefficient}
      />
    </>
  );
}
