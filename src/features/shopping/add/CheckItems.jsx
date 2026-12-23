import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  isLeast,
  startQuantity,
  stepQuantity,
} from "../../../domain/shopping/quantity.js";
import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { Stepper } from "../../../ui/components/Stepper.jsx";
import { Check } from "../../../ui/icons/index.js";
import { ItemImage } from "../ItemImage.jsx";
import { Quantity } from "../Quantity.jsx";
import styles from "./Add.module.css";

// One article understood: its drawing, its name, and how many.
function Card({ item, onChange, onRemove }) {
  const { t } = useTranslation();
  const { label: name, quantity, unit } = item;
  const step = (direction) =>
    onChange({ ...item, quantity: stepQuantity(quantity, unit, direction) });
  return (
    <li className={styles.card}>
      <div className={styles.head}>
        <ItemImage item={item} />
        <span className={styles.name}>{name}</span>
        <Button
          variant="quiet"
          aria-label={t("shopping.takeOffNamed", { name })}
          onClick={onRemove}
        >
          {t("shopping.takeOff")}
        </Button>
      </div>
      <Stepper
        lessLabel={t("shopping.lessOf", { name })}
        moreLabel={t("shopping.moreOf", { name })}
        onLess={() => step(-1)}
        onMore={() => step(1)}
        atLeast={isLeast(quantity, unit)}
      >
        <Quantity item={item} />
      </Stepper>
    </li>
  );
}

// The articles being corrected; taking the last one off gives the phrase back.
function useCorrection(found, onEmpty) {
  const [items, setItems] = useState(() =>
    found.map((item, id) => ({ id, ...item, ...startQuantity(item) })),
  );
  const change = (next) =>
    setItems(items.map((item) => (item.id === next.id ? next : item)));
  const remove = (id) => {
    const kept = items.filter((item) => item.id !== id);
    setItems(kept);
    if (kept.length === 0) {
      onEmpty();
    }
  };
  return { items, change, remove };
}

/**
 * "Is this right?": the articles understood in a phrase, to correct before
 * they go to the list (CRS-16). Closing it gives the phrase back.
 * @param {{found: object[], onAdd: (items: object[]) => void,
 *   onClose: () => void}} props The articles, what to do with those kept, and
 *   how to go back to the phrase.
 */
export function CheckItems({ found, onAdd, onClose }) {
  const { t } = useTranslation();
  const { items, change, remove } = useCorrection(found, onClose);
  const contents = items.map(({ label, quantity, unit }) => ({
    label,
    quantity,
    unit,
  }));
  return (
    <BottomSheet closable title={t("shopping.checkPhrase")} onClose={onClose}>
      <ul className={styles.cards}>
        {items.map((item) => (
          <Card
            key={item.id}
            item={item}
            onChange={change}
            onRemove={() => remove(item.id)}
          />
        ))}
      </ul>
      <div className={styles.confirm}>
        <Button
          variant="primary"
          wide
          icon={Check}
          onClick={() => onAdd(contents)}
        >
          {t("shopping.addAll", { count: items.length })}
        </Button>
      </div>
    </BottomSheet>
  );
}
