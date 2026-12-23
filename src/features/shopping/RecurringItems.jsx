import { useState } from "react";
import { useTranslation } from "react-i18next";

import { absentLabels, proposals } from "../../domain/shopping/recurring.js";
import { HowMany } from "./HowMany.jsx";
import { ItemImage } from "./ItemImage.jsx";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";

// Everyday items offered on every list, after the recurring ones (SIM-03).
const EVERYDAY = ["milk", "bread", "egg", "banana", "tomato", "apple"];
const TILES = 6;

function Tile({ item, onAdd }) {
  const { t } = useTranslation();
  return (
    <li>
      <button
        type="button"
        className={parts.tile}
        aria-label={t("shopping.addRecurring", { name: item.label })}
        onClick={() => onAdd(item)}
      >
        <ItemImage item={item} size="l" />
        <span>{item.label}</span>
      </button>
    </li>
  );
}

/**
 * Items added by touching their drawing (CRS-07, SIM-03): the recurring
 * items that the list lacks, then everyday items. A touch asks how many.
 * @param {{recurring: object[], items: object[],
 *   onAdd: (item: object) => void}} props The recurring items kept, the items
 *   of the list, and what to do when one is chosen.
 */
export function RecurringItems({ recurring, items, onAdd }) {
  const { t } = useTranslation();
  const [choosing, setChoosing] = useState(null);
  const kept = proposals(recurring, items);
  const everyday = absentLabels(
    EVERYDAY.map((key) => t(`shopping.food.${key}`)),
    [...items, ...recurring],
  ).map((label) => ({ id: label, label, quantity: null, unit: null }));
  const offered = [...kept, ...everyday].slice(0, Math.max(TILES, kept.length));
  if (offered.length === 0) {
    return null;
  }
  return (
    <section aria-label={t("shopping.recurringTitle")}>
      <h2 className={styles.aisle}>{t("shopping.recurringTitle")}</h2>
      <ul className={parts.tiles}>
        {offered.map((one) => (
          <Tile key={one.id} item={one} onAdd={setChoosing} />
        ))}
      </ul>
      {choosing && (
        <HowMany
          item={choosing}
          onClose={() => setChoosing(null)}
          onAdd={(chosen) => {
            setChoosing(null);
            onAdd(chosen);
          }}
        />
      )}
    </section>
  );
}
