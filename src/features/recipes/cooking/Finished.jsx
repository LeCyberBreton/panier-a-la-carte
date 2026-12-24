import { Button } from "../../../ui/components/Button.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { ChevronLeft, Utensils } from "../../../ui/icons/index.js";
import { useRecipeTexts } from "../useRecipeTexts.js";
import styles from "./Cooking.module.css";
import wholeStyles from "./Whole.module.css";

/**
 * After the last step.
 * @param {{title: string, onFinish: () => void, onBack: () => void}} props
 *   The recipe, what goes back to its sheet, and what shows the last step.
 */
export function Finished({ title, onFinish, onBack }) {
  const { t } = useRecipeTexts();
  return (
    <>
      <div className={wholeStyles.whole} role="status">
        <span className={`${wholeStyles.disc} ${wholeStyles.ok}`}>
          <Icon glyph={Utensils} />
        </span>
        <h2 className={styles.big}>{t("recipes.cooking.enjoy")}</h2>
        <p className={wholeStyles.about}>{title}</p>
      </div>
      <div className={`${styles.dock} ${styles.stacked}`}>
        <Button variant="primary" className={styles.go} onClick={onFinish}>
          {t("recipes.cooking.finish")}
        </Button>
        <Button wide icon={ChevronLeft} onClick={onBack}>
          {t("recipes.cooking.lastStep")}
        </Button>
      </div>
    </>
  );
}
