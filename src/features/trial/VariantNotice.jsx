import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Trial.module.css";

/**
 * Says that the portion is a variant, and goes back to the original one
 * (SUB-05): applying a replacement never changes the original.
 * @param {{trial: object}} props The trial.
 */
export function VariantNotice({ trial }) {
  const { t } = useIngredientTexts();
  return (
    <div role="status">
      {trial.isVariant && (
        <p className={styles.notice}>
          {t("trial.variant.notice")}{" "}
          <button
            type="button"
            className={styles.button}
            onClick={trial.restore}
          >
            {t("trial.variant.restore")}
          </button>
        </p>
      )}
    </div>
  );
}
