import { useTranslation } from "react-i18next";

import { ItemImage } from "../ItemImage.jsx";
import { Quantity } from "../Quantity.jsx";
import { buzz } from "./buzz.js";
import styles from "./InStore.module.css";

/**
 * An item to take (SIM-05): its drawing, its name in large letters, its
 * quantity, and a large box on the right, within reach of the thumb. Nothing
 * else: an item not found is dealt with once, at the end (CRS-52). The box takes the whole row as its target (I7), and the phone
 * vibrates briefly when it is ticked.
 * @param {{item: object, onTake: () => void}} props
 */
export function TodoRow({ item, onTake }) {
  const { t } = useTranslation();
  return (
    <li className={styles.item}>
      <ItemImage item={item} size="l" />
      <span className={styles.name}>
        {item.label}
        <span className={styles.detail}>
          <Quantity item={item} />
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
