import { ImportLine } from "./ImportLine.jsx";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

// What keeps the recipe from going on: unknown lines, or none kept.
function blocker(t, lines) {
  const kept = lines.filter((line) => !line.skipped);
  const left = kept.filter((line) => !line.entry).length;
  if (left > 0) {
    return t("recipes.import.left", { count: left });
  }
  return kept.length === 0 ? t("recipes.import.noLine") : null;
}

function Going({ stop, actions }) {
  const { t } = useRecipeTexts();
  return (
    <>
      <p role="status">{stop}</p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          disabled={Boolean(stop)}
          onClick={actions.go}
        >
          {t("recipes.import.continue")}
        </button>
        <button type="button" className={styles.button} onClick={actions.back}>
          {t("recipes.import.back")}
        </button>
      </div>
    </>
  );
}

/**
 * The check of the lines of a pasted recipe, one by one, before it goes on in
 * the form of a new recipe (REC-13).
 * @param {{review: object, entries: object[], actions: object}} props The
 *   lines read, every ingredient, and the ways to correct a line or go on.
 */
export function ImportReview({ review, entries, actions }) {
  const { t } = useRecipeTexts();
  const { title } = review.pasted;
  return (
    <>
      <h2>{t("recipes.import.review")}</h2>
      <p>
        {title
          ? t("recipes.import.titleRead", { title })
          : t("recipes.import.noTitle")}
      </p>
      <ul className={styles.list} aria-label={t("recipes.import.lines")}>
        {review.lines.map((line) => (
          <ImportLine
            key={line.place}
            line={line}
            entries={entries}
            onChoose={(entry) => actions.choose(line.place, entry)}
            onCreate={() => actions.create(line)}
            onSkip={(skipped) => actions.skip(line.place, skipped)}
          />
        ))}
      </ul>
      <Going stop={blocker(t, review.lines)} actions={actions} />
    </>
  );
}
