import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { EU_ALLERGENS, PERSON_DIETS } from "../../domain/household/criteria.js";
import { Fold } from "../../ui/components/Fold.jsx";
import { useIngredients } from "../ingredients/useIngredients.js";
import { useResource } from "../shopping/useResource.js";
import { TextCriterion, TickGroup } from "./CriteriaFields.jsx";
import { FodmapCriteria } from "./FodmapCriteria.jsx";
import { DislikeCriteria, TriggerCriteria } from "./IngredientCriteria.jsx";
import styles from "./Household.module.css";
import { BackLink } from "../../ui/components/BackLink.jsx";

// Allergies: the 14 to declare in the European Union, and others in words.
function Allergies({ person, set, setFrom }) {
  const { t } = useTranslation();
  return (
    <>
      <Fold
        title={t("household.criteria.allergiesChosen", {
          count: person.allergens.length,
        })}
        level={3}
        remember="person.allergies"
      >
        <TickGroup
          bare
          legend={t("household.criteria.allergies")}
          codes={EU_ALLERGENS}
          chosen={person.allergens}
          label={(code) => t(`ingredients.allergen.${code}`)}
          onChange={(change) => setFrom("allergens", change)}
        />
      </Fold>
      <TextCriterion
        label={t("household.criteria.allergyOther")}
        value={person.allergyOther}
        onChange={(allergyOther) => set({ allergyOther })}
      />
      <p className={styles.note}>{t("household.criteria.allergyNote")}</p>
    </>
  );
}

function Diets({ person, set, setFrom }) {
  const { t } = useTranslation();
  return (
    <>
      <TickGroup
        legend={t("household.criteria.diets")}
        codes={PERSON_DIETS}
        chosen={person.diets}
        label={(code) => t(`household.criteria.diet.${code}`)}
        onChange={(change) => setFrom("diets", change)}
      />
      <TextCriterion
        label={t("household.criteria.dietOther")}
        value={person.dietOther}
        onChange={(dietOther) => set({ dietOther })}
      />
      <label className={styles.tick}>
        <input
          type="checkbox"
          checked={person.lessSaturatedFat}
          onChange={() => set({ lessSaturatedFat: !person.lessSaturatedFat })}
        />
        {t("household.criteria.lessSaturatedFat")}
      </label>
    </>
  );
}

/**
 * What a person takes or avoids (FOY-10 to FOY-15, FOY-17), each change kept
 * at once. These details stay on the device and in its backups.
 * @param {{people: object, ingredients: object, personId: string}} props The
 *   repositories and the person.
 */
export function PersonScreen({ people, ingredients, personId }) {
  const { t } = useTranslation();
  const load = useCallback(() => people.get(personId), [people, personId]);
  const { value: person, loaded, error, run } = useResource(load);
  const set = (changes) => run(() => people.setCriteria(personId, changes));
  // From what is saved: the screen may not show the change before yet.
  const setFrom = (field, change) =>
    set((saved) => ({ [field]: change(saved[field]) }));
  const { entries } = useIngredients(ingredients);
  return (
    <>
      <BackLink href="#/household">{t("household.criteria.back")}</BackLink>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && !person && <h1>{t("household.criteria.notFound")}</h1>}
      {person && (
        <>
          <h1>{t("household.criteria.title", { name: person.name })}</h1>
          <p className={styles.note}>{t("household.criteria.privacy")}</p>
          <FodmapCriteria
            fodmap={person.fodmap}
            onChange={(change) => setFrom("fodmap", change)}
          />
          <TriggerCriteria
            triggers={person.triggers}
            entries={entries}
            onChange={(change) => setFrom("triggers", change)}
          />
          <Allergies {...{ person, set, setFrom }} />
          <Diets {...{ person, set, setFrom }} />
          <DislikeCriteria
            dislikes={person.dislikes}
            entries={entries}
            onChange={(change) => setFrom("dislikes", change)}
          />
        </>
      )}
    </>
  );
}
