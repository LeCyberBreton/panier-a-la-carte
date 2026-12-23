import { noteOf, replacementsOf } from "../../domain/substitutions/resolve.js";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Substitutions.module.css";
import { SubstitutionSheet } from "./SubstitutionSheet.jsx";
import { useListActions } from "./useListActions.js";

function Item({ substitution, target, onRemove }) {
  const { t, name, language, grams } = useIngredientTexts();
  const note = noteOf(substitution, language);
  const per100 = grams(substitution.ratio * 100);
  const own = substitution.origin === "own";
  return (
    <li className={styles.item}>
      <span className={styles.what}>
        {t("substitutions.item", { name: name(target), quantity: per100 })}
        <span className={styles.detail}>
          {t("substitutions.detail", {
            role: t(`substitutions.role.${substitution.role}`),
            origin: t(own ? "substitutions.own" : "substitutions.catalogue"),
          })}
        </span>
        {note && <span className={styles.detail}>{note}</span>}
      </span>
      {own && (
        <IconAction
          kind="remove"
          label={t("substitutions.removeNamed", { name: name(target) })}
          onClick={() => onRemove(substitution)}
        />
      )}
    </li>
  );
}

function Items({ found, byId, onRemove }) {
  return (
    <ul className={styles.list}>
      {found.map((s) => (
        <Item
          key={s.id}
          substitution={s}
          target={byId.get(s.to)}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}

/**
 * The replacements of an ingredient, with the way to add one's own (SUB-01,
 * SUB-02, SUB-04).
 * @param {{entry: object, entries: object[], substitutions: object[],
 *   repository: object, run: Function}} props The ingredient, every
 *   ingredient, the resolved substitutions, and the personal repository.
 */
export function SubstitutionList(props) {
  const { entry, entries, substitutions, repository, run } = props;
  const { t, name } = useIngredientTexts();
  const actions = useListActions(repository, run);
  const byId = new Map(entries.map((one) => [one.id, one]));
  const found = replacementsOf(substitutions, entry.id).filter((s) =>
    byId.has(s.to),
  );
  const { removed } = actions;
  return (
    <section aria-label={t("substitutions.title")}>
      <h2>{t("substitutions.title")}</h2>
      {found.length === 0 && <p>{t("substitutions.none")}</p>}
      <Items found={found} byId={byId} onRemove={actions.remove} />
      <UndoNotice
        message={
          removed &&
          t("substitutions.removed", { name: name(byId.get(removed.to)) })
        }
        action={t("ingredients.undo")}
        onUndo={actions.undo}
      />
      <button
        type="button"
        className={styles.button}
        onClick={actions.startAdding}
      >
        {t("substitutions.add")}
      </button>
      {actions.adding && (
        <SubstitutionSheet
          entry={entry}
          choices={entries.filter((one) => one.id !== entry.id)}
          onSave={actions.save}
          onClose={actions.stopAdding}
        />
      )}
    </section>
  );
}
