import { IconAction } from "../../../ui/components/IconAction.jsx";
import { useRecipeTexts } from "../useRecipeTexts.js";
import styles from "./Cooking.module.css";

/**
 * The way out, the name of the recipe and the menu, on one line.
 * @param {{title: string, onClose: () => void,
 *   menu: import("react").ReactNode}} props
 */
export function CookingHeader({ title, onClose, menu }) {
  const { t } = useRecipeTexts();
  return (
    <header className={styles.header}>
      <IconAction
        kind="close"
        label={t("recipes.cooking.quit")}
        onClick={onClose}
      />
      <h1 className={styles.title}>{title}</h1>
      {menu}
    </header>
  );
}
