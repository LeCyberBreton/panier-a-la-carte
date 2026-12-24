import { useId, useState } from "react";

import { IconAction } from "../../ui/components/IconAction.jsx";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Trial.module.css";

function Line({ line, entry, onChange, onRemove }) {
  const { t, name, weighed } = useIngredientTexts();
  const label = name(entry);
  const hint = weighed(entry);
  const hintId = useId();
  return (
    <li className={styles.line}>
      <span className={styles.name}>
        {label}
        {hint && (
          <small id={hintId} className={styles.hint}>
            {hint}
          </small>
        )}
      </span>
      <input
        className={`${styles.field} ${styles.quantity}`}
        inputMode="decimal"
        aria-describedby={hint ? hintId : undefined}
        aria-label={t("trial.quantity", {
          name: label,
          unit: t(`unitNames.${entry.unit}`),
        })}
        value={line.text}
        onChange={(event) => onChange(line.key, event.target.value)}
      />
      <span>{t(`unitNames.${entry.unit}`)}</span>
      <IconAction
        kind="remove"
        label={t("trial.removeNamed", { name: label })}
        onClick={() => onRemove(line.key)}
      />
    </li>
  );
}

function AddLine({ entries, onAdd }) {
  const { t, name } = useIngredientTexts();
  const id = useId();
  const [picked, setPicked] = useState("");
  const sorted = [...entries].sort((a, b) => name(a).localeCompare(name(b)));
  return (
    <div className={styles.add}>
      <label htmlFor={id} className={styles.name}>
        {t("trial.pick")}
        <select
          id={id}
          className={`${styles.field} ${styles.name}`}
          value={picked}
          onChange={(event) => setPicked(event.target.value)}
        >
          <option value="" />
          {sorted.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {name(entry)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className={styles.button}
        disabled={!picked}
        onClick={() => {
          onAdd(picked);
          setPicked("");
        }}
      >
        {t("trial.add")}
      </button>
    </div>
  );
}

/**
 * The ingredients of the portion, with their quantity, and the way to add one.
 * @param {{trial: object, entries: object[]}} props The trial state and the
 *   ingredients that can be added.
 */
export function TrialLines({ trial, entries }) {
  const { t } = useIngredientTexts();
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  return (
    <section aria-label={t("trial.lines")}>
      <h2>{t("trial.lines")}</h2>
      <ul className={styles.lines}>
        {trial.lines
          .filter((line) => byId.has(line.id))
          .map((line) => (
            <Line
              key={line.key}
              line={line}
              entry={byId.get(line.id)}
              onChange={trial.change}
              onRemove={trial.remove}
            />
          ))}
      </ul>
      <AddLine entries={entries} onAdd={trial.add} />
    </section>
  );
}
