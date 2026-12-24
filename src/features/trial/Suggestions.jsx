import { noteOf } from "../../domain/substitutions/resolve.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Trial.module.css";

function Option({ from, option, onApply }) {
  const { t, name, language, format } = useIngredientTexts();
  const { substitution, entry, quantity } = option;
  const note = noteOf(substitution, language);
  const names = { from: name(from), to: name(entry) };
  return (
    <li className={styles.line}>
      <span className={styles.name}>
        {t("trial.suggest.item", {
          ...names,
          quantity: format.format(quantity),
          unit: t(`units.${entry.unit}`, { count: quantity }),
        })}
        <span className={styles.detail}>
          {t(`substitutions.role.${substitution.role}`)}
          {note && ` · ${note}`}
        </span>
      </span>
      <button
        type="button"
        className={styles.button}
        aria-label={t("trial.suggest.applyNamed", names)}
        onClick={() => onApply(entry.id, quantity)}
      >
        {t("trial.suggest.apply")}
      </button>
    </li>
  );
}

/**
 * The replacements that make the portion compatible for the person (SUB-03),
 * each with a button that applies it to a variant of the portion (SUB-05).
 * @param {{trial: object, entries: object[]}} props The trial and ingredients.
 */
export function Suggestions({ trial, entries }) {
  const { t } = useIngredientTexts();
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const idOf = new Map(trial.lines.map((line) => [line.key, line.id]));
  const { suggestions } = trial.result;
  if (suggestions.length === 0) {
    return null;
  }
  return (
    <section aria-label={t("trial.suggest.title")}>
      <h2>{t("trial.suggest.title")}</h2>
      <ul className={styles.lines}>
        {suggestions.flatMap(({ key, options }) =>
          options.map((option) => (
            <Option
              key={`${key}-${option.substitution.id}`}
              from={byId.get(idOf.get(key))}
              option={option}
              onApply={(id, quantity) => trial.replace(key, id, quantity)}
            />
          )),
        )}
      </ul>
    </section>
  );
}
