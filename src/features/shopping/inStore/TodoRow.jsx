import { useTranslation } from "react-i18next";

import { ItemImage } from "../ItemImage.jsx";
import { Quantity } from "../Quantity.jsx";
import { buzz } from "./buzz.js";
import parts from "./Parts.module.css";
import styles from "./InStore.module.css";

/**
 * An item to take (SIM-05): its drawing, its name in large letters, its
 * quantity with a button that says "Not found" in words on the same line,
 * so that the row stays low (P6), and a large box on the right, within reach
 * of the thumb. The box takes the whole row as its target (I7), and the phone
 * vibrates briefly when it is ticked.
 * @param {{item: object, onTake: () => void, onOptions: () => void}} props
 */
export function TodoRow({ item, onTake, onOptions }) {
  const { t } = useTranslation();
  return (
    <li className={styles.item}>
      <ItemImage item={item} size="l" />
      <span className={styles.name}>
        {item.label}
        <span className={styles.detail}>
          <span className={parts.row}>
            <Quantity item={item} />
            <button
              type="button"
              className={parts.more}
              aria-label={t("inStore.options", { name: item.label })}
              aria-haspopup="dialog"
              onClick={onOptions}
            >
              {t("inStore.notFoundShort")}
            </button>
          </span>
        </span>
      </span>
      <button
        type="button"
        className={styles.box}
        aria-label={t("inStore.check", { name: item.label })}
        onClick={() => {
          buzz();
          onTake();
        }}
      />
    </li>
  );
}
