import { useTranslation } from "react-i18next";

import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";
import { Icon } from "../../ui/Icon.jsx";
import { Star } from "../../ui/icons/index.js";

/**
 * Marks an item as recurring, or not (CRS-07). A recurring item is offered
 * again in one tap on every list that lacks it.
 * @param {{item: object, recurring: boolean, onToggle: () => void}} props The
 *   item, whether it is kept as recurring, and how to change that.
 */
export function RecurringStar({ item, recurring, onToggle }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className={`${styles.button} ${parts.withIcon}`}
      aria-pressed={recurring}
      aria-label={t("shopping.recurringNamed", { name: item.label })}
      onClick={onToggle}
    >
      <Icon glyph={Star} filled={recurring} />
      {t("shopping.recurringShort")}
    </button>
  );
}
