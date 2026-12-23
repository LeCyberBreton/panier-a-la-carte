import { useTranslation } from "react-i18next";

import { Icon } from "../../ui/Icon.jsx";
import { House } from "../../ui/icons/index.js";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";

/**
 * Marks a food as always at home, or not (CRS-03, S23): the lists made from
 * the menus then leave it out. Only for an item known as an ingredient.
 * @param {{item: object, pantry?: string[], onToggle: (on: boolean) => void}}
 *   props The item, the foods always at home, and how to change that.
 */
export function HomeToggle({ item, pantry, onToggle }) {
  const { t } = useTranslation();
  if (!pantry || !item.ingredientId) {
    return null;
  }
  const on = pantry.includes(item.ingredientId);
  return (
    <button
      type="button"
      className={`${styles.button} ${parts.withIcon}`}
      aria-pressed={on}
      aria-label={t("shopping.alwaysHomeNamed", { name: item.label })}
      onClick={() => onToggle(!on)}
    >
      <Icon glyph={House} filled={on} />
      {t("shopping.alwaysHome")}
    </button>
  );
}
