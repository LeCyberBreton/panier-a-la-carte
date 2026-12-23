import { Fragment } from "react";

import { initialOf } from "../../domain/ingredients/normalize.js";
import { ShowMore } from "../../ui/components/ShowMore.jsx";
import { Icon } from "../../ui/Icon.jsx";
import { ChevronRight } from "../../ui/icons/index.js";
import { usePaged } from "../../ui/usePaged.js";
import { ConfidenceLabel } from "./ConfidenceLabel.jsx";
import { useIngredientTexts } from "./ingredientTexts.js";
import styles from "./Ingredients.module.css";

function Row({ entry }) {
  const { t, name } = useIngredientTexts();
  return (
    <li>
      <a className={styles.row} href={`#/ingredients/${entry.id}`}>
        <span>
          {name(entry)}
          {entry.origin === "own" && (
            <span className={styles.detail}>{t("ingredients.own")}</span>
          )}
        </span>
        <span className={styles.end}>
          <ConfidenceLabel confidence={entry.confidence} />
          <Icon glyph={ChevronRight} />
        </span>
      </a>
    </li>
  );
}

// Before the first ingredient of each letter, the letter, A to Z, while the
// catalogue is browsed rather than searched. Seen, not read aloud: the names
// already start with it.
function Letter({ entry, before, browsing }) {
  const { name } = useIngredientTexts();
  const letter = initialOf(name(entry));
  if (!browsing || (before && initialOf(name(before)) === letter)) {
    return null;
  }
  return (
    <li className={styles.letter} aria-hidden="true">
      {letter}
    </li>
  );
}

/**
 * The ingredients found, twenty at a time (LIS-01), each with how far to
 * trust it; the letters A to Z between them while browsing.
 * @param {{found: object[], browsing: boolean}} props The ingredients, and
 *   whether the catalogue is browsed rather than searched.
 */
export function Results({ found, browsing }) {
  const { t } = useIngredientTexts();
  const { shown, rest, more } = usePaged(found);
  if (found.length === 0) {
    return <p>{t("ingredients.noResult")}</p>;
  }
  return (
    <>
      <ul
        className={styles.list}
        aria-label={t("ingredients.title")}
        data-tour="ingredients-list"
      >
        {shown.map((entry, place) => (
          <Fragment key={entry.id}>
            <Letter {...{ entry, browsing }} before={shown[place - 1]} />
            <Row entry={entry} />
          </Fragment>
        ))}
      </ul>
      <ShowMore rest={rest} onMore={more} />
    </>
  );
}
