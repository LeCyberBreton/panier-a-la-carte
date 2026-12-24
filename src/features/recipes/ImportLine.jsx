import { useState } from "react";

import { useOnce } from "../../ui/useOnce.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import { IngredientPicker } from "./IngredientPicker.jsx";
import styles from "./Recipes.module.css";

function Found({ line }) {
  const { t, name } = useIngredientTexts();
  if (!line.entry) {
    return null;
  }
  const quantity =
    line.quantity === null
      ? ""
      : ` · ${t("recipes.import.quantity", {
          quantity: line.quantity,
          unit: t(`units.${line.entry.unit}`, { count: line.quantity }),
        })}`;
  return (
    <strong>
      {name(line.entry)}
      {quantity}
    </strong>
  );
}

function Button({ label, onClick }) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      {label}
    </button>
  );
}

function Skipped({ line, onSkip }) {
  const { t } = useIngredientTexts();
  return (
    <li className={styles.line}>
      <span className={styles.name}>
        {line.text} <em>{t("recipes.import.skipped")}</em>
      </span>
      <Button label={t("recipes.import.keep")} onClick={() => onSkip(false)} />
    </li>
  );
}

function Said({ line }) {
  const { t } = useIngredientTexts();
  return (
    <span className={styles.name}>
      {line.text}
      <span className={styles.detail}>
        <Found line={line} />
      </span>
      {line.problems.map((problem) => (
        <span key={problem} className={styles.detail}>
          {t(`recipes.import.problem.${problem}`)}
        </span>
      ))}
    </span>
  );
}

/**
 * One pasted line of ingredients, with what was found, what is left to
 * correct, and the ways to correct it (REC-13).
 * @param {{line: object, entries: object[], onChoose: Function,
 *   onCreate: Function, onSkip: Function}} props
 */
export function ImportLine({ line, entries, onChoose, onCreate, onSkip }) {
  const { t } = useIngredientTexts();
  const [picking, setPicking] = useState(false);
  const create = useOnce(onCreate);
  if (line.skipped) {
    return <Skipped line={line} onSkip={onSkip} />;
  }
  const unknown = !line.entry;
  const pick = (entry) => {
    setPicking(false);
    onChoose(entry);
  };
  return (
    <li className={styles.line}>
      <Said line={line} />
      {(unknown || picking) && (
        <IngredientPicker entries={entries} used={new Set()} onAdd={pick} />
      )}
      {!unknown && !picking && (
        <Button
          label={t("recipes.import.change")}
          onClick={() => setPicking(true)}
        />
      )}
      {unknown && line.read.name && (
        <Button
          label={t("recipes.import.create", { name: line.read.name })}
          onClick={create}
        />
      )}
      <Button label={t("recipes.import.skip")} onClick={() => onSkip(true)} />
    </li>
  );
}
