import { useMemo, useState } from "react";

import { searchIngredients } from "../../domain/ingredients/search.js";
import { useIngredientTexts } from "./ingredientTexts.js";
import styles from "./Ingredients.module.css";
import { Results } from "./IngredientResults.jsx";
import { OwnIngredientSheet } from "./OwnIngredientSheet.jsx";
import { useIngredients } from "./useIngredients.js";
import { Lead } from "../../ui/components/Lead.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { LinkCard } from "../../ui/components/Card.jsx";
import { Plus, UtensilsCrossed } from "../../ui/icons/index.js";
import { useOnce } from "../../ui/useOnce.js";

// The way to try a portion, as a card that says what it is for.
function TrialCard() {
  const { t } = useIngredientTexts();
  return (
    <LinkCard
      href="#/trial"
      icon={UtensilsCrossed}
      detail={t("ingredients.trialLead")}
      data-tour="ingredients-trial"
    >
      {t("ingredients.trial")}
    </LinkCard>
  );
}

function AddIngredient({ repository, run }) {
  const { t } = useIngredientTexts();
  const [adding, setAdding] = useState(false);
  const create = useOnce((fields) => run(() => repository.createOwn(fields)));
  const save = async (fields) => {
    if (await create(fields)) {
      setAdding(false);
    }
  };
  return (
    <>
      <Button
        wide
        icon={Plus}
        data-tour="ingredients-add"
        onClick={() => setAdding(true)}
      >
        {t("ingredients.add")}
      </Button>
      {adding && (
        <OwnIngredientSheet onSave={save} onClose={() => setAdding(false)} />
      )}
    </>
  );
}

/**
 * The catalogue of ingredients, with a search that forgives accents and
 * plurals (CAT-02), and the way to add one of one's own (CAT-03).
 * @param {{repository: object, tourEntry?: object}} props The personal
 *   ingredients, and the entry of the tour of the screen.
 */
export function IngredientsScreen({ repository, tourEntry = null }) {
  const { t, language } = useIngredientTexts();
  const { entries, loaded, error, run } = useIngredients(repository);
  const [query, setQuery] = useState("");
  const found = useMemo(
    () => searchIngredients(entries, query, language),
    [entries, query, language],
  );
  return (
    <>
      <BackLink href="#/shopping">{t("ingredients.back")}</BackLink>
      {tourEntry}
      <h1>{t("ingredients.title")}</h1>
      <Lead>{t("ingredients.lead")}</Lead>
      <p className={styles.notice}>{t("ingredients.notice")}</p>
      <TrialCard />
      <label htmlFor="ingredient-search">{t("ingredients.search")}</label>
      <input
        id="ingredient-search"
        data-tour="ingredients-search"
        type="search"
        className={styles.field}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {error && <p role="alert">{t(`ingredients.error.${error}`)}</p>}
      {loaded && (
        <>
          <p role="status">{t("ingredients.count", { count: found.length })}</p>
          <Results found={found} browsing={query.trim() === ""} />
        </>
      )}
      <AddIngredient repository={repository} run={run} />
    </>
  );
}
