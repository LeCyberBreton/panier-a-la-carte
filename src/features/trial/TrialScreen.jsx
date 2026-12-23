import { useIngredients } from "../ingredients/useIngredients.js";
import { useSubstitutions } from "../substitutions/useSubstitutions.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import { FatPanel } from "./FatPanel.jsx";
import { StatusPicker } from "./StatusPicker.jsx";
import styles from "./Trial.module.css";
import { Suggestions } from "./Suggestions.jsx";
import { TrialLines } from "./TrialLines.jsx";
import { useTrial } from "./useTrial.js";
import { VariantNotice } from "./VariantNotice.jsx";
import { VerdictPanel } from "./VerdictPanel.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";

/**
 * Tries the verdict on a portion made by hand, without menus or recipes: the
 * person's limits are chosen on the screen (lot 3).
 * @param {{repository: object, substitutions?: object|null,
 *   ingredientId: string|null}} props The personal ingredients and
 *   substitutions, and an ingredient to start the portion with.
 */
export function TrialScreen({ repository, substitutions, ingredientId }) {
  const { t } = useIngredientTexts();
  const { entries, loaded, error } = useIngredients(repository);
  const known = useSubstitutions(substitutions);
  const trial = useTrial(entries, ingredientId, known.substitutions);
  return (
    <>
      <BackLink href="#/ingredients">{t("ingredients.backToList")}</BackLink>
      <h1>{t("trial.title")}</h1>
      <p>{t("trial.intro")}</p>
      <p className={styles.notice}>{t("trial.approx")}</p>
      {error && <p role="alert">{t(`ingredients.error.${error}`)}</p>}
      {loaded && (
        <>
          <StatusPicker statuses={trial.statuses} onChange={trial.setStatus} />
          <VariantNotice trial={trial} />
          <TrialLines trial={trial} entries={entries} />
          {trial.result.usable.length === 0 ? (
            <p>{t("trial.empty")}</p>
          ) : (
            <>
              <VerdictPanel result={trial.result} entries={entries} />
              <Suggestions trial={trial} entries={entries} />
              <FatPanel fat={trial.result.fat} entries={entries} />
            </>
          )}
        </>
      )}
    </>
  );
}
