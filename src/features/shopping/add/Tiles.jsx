import { useId } from "react";
import { useTranslation } from "react-i18next";

import { startQuantity } from "../../../domain/shopping/quantity.js";
import { absentLabels } from "../../../domain/shopping/recurring.js";
import { ItemImage } from "../ItemImage.jsx";
import { Quantity } from "../Quantity.jsx";
import { listedAs } from "./addActions.js";
import styles from "./Tiles.module.css";

// Everyday items offered on every list, after the recurring ones (SIM-03).
const EVERYDAY = [
  ...["milk", "bread", "egg", "banana", "tomato", "apple"],
  ...["butter", "cheese", "pasta"],
];

// How many are on the list: a number alone, or a measure.
function Badge({ item, id }) {
  const { quantity, unit } = startQuantity(item);
  return (
    <span className={styles.badge} id={id}>
      {unit === "piece" ? quantity : <Quantity item={{ quantity, unit }} />}
    </span>
  );
}

function Tile({ item, listed, onTouch }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <li>
      <button
        type="button"
        className={listed ? `${styles.tile} ${styles.listed}` : styles.tile}
        aria-label={t("shopping.addRecurring", { name: item.label })}
        aria-describedby={listed && id}
        onClick={() => onTouch(item)}
      >
        <ItemImage item={item} size="l" />
        <span className={styles.name}>{item.label}</span>
        {listed && <Badge item={listed} id={id} />}
      </button>
    </li>
  );
}

/**
 * Items added by touching their drawing (CRS-07, SIM-03): the recurring
 * items, then everyday items. A touch adds one, another touch one more; the
 * drawings stay in place, so that nothing moves under the finger.
 * @param {{recurring: object[], items: object[],
 *   onTouch: (item: object) => void}} props The recurring items kept, the
 *   items of the list, and what a touch does.
 */
export function Tiles({ recurring, items, onTouch }) {
  const { t } = useTranslation();
  const everyday = absentLabels(
    EVERYDAY.map((key) => t(`shopping.food.${key}`)),
    recurring,
  ).map((label) => ({ id: label, label, quantity: null, unit: null }));
  const size = Math.max(EVERYDAY.length, recurring.length);
  const offered = [...recurring, ...everyday].slice(0, size);
  return (
    <ul className={styles.tiles} aria-label={t("shopping.recurringTitle")}>
      {offered.map((item) => (
        <Tile
          key={item.id}
          {...{ item, onTouch }}
          listed={listedAs(items, item.label)}
        />
      ))}
    </ul>
  );
}
