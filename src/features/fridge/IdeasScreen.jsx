import { useTranslation } from "react-i18next";

import { fridgeIdeas } from "../../domain/fridge/ideas.js";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import { ShowMore } from "../../ui/components/ShowMore.jsx";
import { usePaged } from "../../ui/usePaged.js";
import { CheckList } from "../menus/CheckList.jsx";
import slot from "../menus/Slot.module.css";
import styles from "./Fridge.module.css";
import { IdeaCard } from "./IdeaCard.jsx";

// How many dishes are shown at a time.
const SHOWN = 4;

// Which foods to finish first (DIS-02): the dishes that use them come first.
function FinishFirst({ foods, first, onFirst }) {
  const { t } = useTranslation();
  const chosen = foods.filter(({ key }) => first.includes(key));
  const toggle = (key) =>
    onFirst(
      first.includes(key) ? first.filter((k) => k !== key) : [...first, key],
    );
  return (
    <Fold
      title={t("fridge.first")}
      summary={chosen.map(({ name }) => name).join(", ")}
    >
      <div className={slot.names} role="group" aria-label={t("fridge.first")}>
        {foods.map(({ key, name }) => (
          <label key={key} className={`${slot.name} ${styles.choice}`}>
            <input
              type="checkbox"
              checked={first.includes(key)}
              onChange={() => toggle(key)}
            />
            {name}
          </label>
        ))}
      </div>
    </Fold>
  );
}

// The dishes that someone who eats tonight cannot have, and why (FOY-27).
function Hidden({ hidden, context }) {
  const { t } = useTranslation();
  return (
    hidden.length > 0 && (
      <Fold title={t("fridge.hidden", { count: hidden.length })}>
        <ul className={styles.hidden}>
          {hidden.map(({ recipe, reasons }) => (
            <li key={recipe.id}>
              {recipe.title}
              <CheckList reasons={reasons} context={context} />
            </li>
          ))}
        </ul>
      </Fold>
    )
  );
}

/**
 * The dishes to cook with the foods ticked, the best first (DIS-03).
 * @param {{fridge: object, foods: object[], first: string[],
 *   onFirst: (keys: string[]) => void}} props What useFridge gives, the foods
 *   ticked, the keys of those to finish first, and how to change them.
 */
export function IdeasScreen({ fridge, foods, first, onFirst }) {
  const { t } = useTranslation();
  const { context, pantry, day, dinner, nameOf } = fridge;
  const { found, hidden } = fridgeIdeas({
    ...context,
    ...{ foods, first, pantry, date: day, guests: dinner.guests },
  });
  const { shown, rest, more } = usePaged(found, SHOWN);
  return (
    <>
      <BackLink href="#/fridge">{t("fridge.title")}</BackLink>
      <h1>{t("fridge.ideas")}</h1>
      {foods.length > 1 && <FinishFirst {...{ foods, first, onFirst }} />}
      {found.length === 0 && <p role="status">{t("fridge.noDish")}</p>}
      <ul className={styles.ideas} aria-label={t("fridge.ideas")}>
        {shown.map((idea) => (
          <IdeaCard key={idea.recipe.id} idea={idea} nameOf={nameOf} />
        ))}
      </ul>
      <ShowMore rest={rest} onMore={more} />
      <Hidden hidden={hidden} context={context} />
    </>
  );
}
