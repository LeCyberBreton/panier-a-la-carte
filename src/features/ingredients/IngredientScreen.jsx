import { useState } from "react";

import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { Replacements } from "../substitutions/Replacements.jsx";
import { CategoryFields } from "./CategoryFields.jsx";
import { ConfidenceLabel } from "./ConfidenceLabel.jsx";
import { IngredientFacts } from "./IngredientFacts.jsx";
import { useIngredientTexts } from "./ingredientTexts.js";
import styles from "./Ingredients.module.css";
import { LimitSheet } from "./LimitSheet.jsx";
import { ThresholdList } from "./ThresholdList.jsx";
import { useIngredients } from "./useIngredients.js";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";

function Missing({ removed, onUndo }) {
  const { t } = useIngredientTexts();
  return (
    <>
      <BackLink href="#/ingredients">{t("ingredients.backToList")}</BackLink>
      <UndoNotice
        message={removed && t("ingredients.removed", { name: removed })}
        action={t("ingredients.undo")}
        onUndo={onUndo}
      />
      {!removed && <p>{t("ingredients.notFound")}</p>}
    </>
  );
}

function Limits({ entry, repository, run }) {
  const { t } = useIngredientTexts();
  const [editing, setEditing] = useState(null);
  const save = async (value) => {
    if (await run(() => repository.setLimit(entry, editing, value))) {
      setEditing(null);
    }
  };
  return (
    <>
      <h2>{t("ingredients.limits")}</h2>
      <ThresholdList
        entry={entry}
        onEdit={setEditing}
        onReset={(group) => run(() => repository.resetLimit(entry, group))}
      />
      {editing && (
        <LimitSheet
          entry={entry}
          subgroup={editing}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

function Sheet({ entry, repository, run, error, onRemoved, replacements }) {
  const texts = useIngredientTexts();
  const { t } = texts;
  const remove = async () => {
    if (await run(() => repository.remove(entry.customId))) {
      onRemoved(texts.name(entry));
    }
  };
  return (
    <>
      <BackLink href="#/ingredients">{t("ingredients.backToList")}</BackLink>
      <h1>{texts.name(entry)}</h1>
      <ConfidenceLabel confidence={entry.confidence} />
      {entry.origin === "own" && <p>{t("ingredients.ownNote")}</p>}
      {entry.origin === "own" && (
        <CategoryFields
          value={entry}
          onChange={(category) =>
            run(() => repository.updateOwn(entry.customId, category))
          }
        />
      )}
      <IngredientFacts entry={entry} />
      <a className={styles.back} href={`#/trial/${entry.id}`}>
        {t("ingredients.tryPortion")}
      </a>
      <Limits {...{ entry, repository, run }} />
      <Replacements entry={entry} {...replacements} />
      <p className={styles.notice}>{t("ingredients.notice")}</p>
      {error && <p role="alert">{t(`ingredients.error.${error}`)}</p>}
      {entry.origin === "own" && (
        <IconAction
          kind="remove"
          label={t("ingredients.remove")}
          onClick={remove}
        />
      )}
    </>
  );
}

/**
 * The sheet of an ingredient: what it is, its limits with their sources
 * (CAT-05), and the values the user changed (CAT-04).
 * @param {{repository: object, substitutions?: object|null,
 *   ingredientId: string}} props The personal ingredients and substitutions.
 */
export function IngredientScreen({
  repository,
  substitutions = null,
  ingredientId,
}) {
  const { t } = useIngredientTexts();
  const { entries, loaded, error, run } = useIngredients(repository);
  const [removed, setRemoved] = useState(null);
  const entry = entries.find((one) => one.id === ingredientId);

  if (!loaded) {
    return error && <p role="alert">{t(`ingredients.error.${error}`)}</p>;
  }
  if (!entry) {
    const undo = () => run(() => repository.restore(ingredientId));
    return <Missing removed={removed} onUndo={undo} />;
  }
  return (
    <Sheet
      {...{ entry, repository, run, error }}
      replacements={{ entries, repository: substitutions }}
      onRemoved={setRemoved}
    />
  );
}
