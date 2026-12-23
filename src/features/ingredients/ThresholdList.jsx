import { SUBGROUPS } from "../../domain/ingredients/subgroups.js";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { useIngredientTexts } from "./ingredientTexts.js";
import { citationOf } from "./sourceText.js";
import styles from "./Ingredients.module.css";

function Where({ entry, subgroup }) {
  const { t } = useIngredientTexts();
  const limit = entry.thresholds[subgroup];
  if (!limit) {
    return null;
  }
  if (limit.confidence !== "personal") {
    return t("ingredients.from", {
      source: citationOf(limit.source),
      date: limit.date,
    });
  }
  const own = entry.origin === "own";
  return t(own ? "ingredients.enteredByYou" : "ingredients.byYou");
}

function LimitButtons({ entry, subgroup, onEdit, onReset }) {
  const { t, group } = useIngredientTexts();
  const name = group(subgroup);
  const own = entry.origin === "own";
  const undoable = own
    ? subgroup in entry.thresholds
    : entry.corrected.includes(subgroup);
  const prefix = own ? "clear" : "reset";
  return (
    <span className={styles.actions}>
      <IconAction
        kind="edit"
        label={t("ingredients.editNamed", { group: name })}
        onClick={() => onEdit(subgroup)}
      />
      {undoable && (
        <button
          type="button"
          className={styles.button}
          aria-label={t(`ingredients.${prefix}Named`, { group: name })}
          onClick={() => onReset(subgroup)}
        >
          {t(`ingredients.${prefix}`)}
        </button>
      )}
    </span>
  );
}

/**
 * The limit of each sub-group for an ingredient, with where it comes from
 * (CAT-05), and the ways to change it (CAT-04).
 * @param {{entry: object, onEdit: (subgroup: string) => void,
 *   onReset: (subgroup: string) => void}} props The ingredient and actions.
 */
export function ThresholdList({ entry, onEdit, onReset }) {
  const { t, group, limit } = useIngredientTexts();
  return (
    <ul className={styles.list} aria-label={t("ingredients.limits")}>
      {SUBGROUPS.map((subgroup) => (
        <li key={subgroup} className={styles.limit}>
          <strong>{group(subgroup)}</strong>
          <span>{limit(entry.thresholds[subgroup])}</span>
          <span className={styles.detail}>
            <Where entry={entry} subgroup={subgroup} />
          </span>
          <LimitButtons {...{ entry, subgroup, onEdit, onReset }} />
        </li>
      ))}
    </ul>
  );
}
