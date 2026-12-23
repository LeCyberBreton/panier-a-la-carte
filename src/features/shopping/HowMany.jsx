import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  isLeast,
  startQuantity,
  stepQuantity,
} from "../../domain/shopping/quantity.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Stepper } from "../../ui/components/Stepper.jsx";
import { Check } from "../../ui/icons/index.js";
import { ItemImage } from "./ItemImage.jsx";
import parts from "./HowMany.module.css";
import { Quantity } from "./Quantity.jsx";

// The drawing of the item and the question.
function Head({ item }) {
  const { t } = useTranslation();
  return (
    <div className={parts.head}>
      <ItemImage item={item} size="l" />
      <p className={parts.question}>{t("shopping.howMany")}</p>
    </div>
  );
}

/**
 * How many of an item touched among "Often bought": "−" and "+" of 60 px, the
 * quantity said in words as it changes, then "Add to the list" (SIM-03).
 * @param {{item: object, onAdd: (item: object) => void,
 *   onClose: () => void}} props The item, what to do with it once its
 *   quantity is chosen, and how to give up.
 */
export function HowMany({ item, onAdd, onClose }) {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState(() => startQuantity(item));
  const { quantity, unit } = chosen;
  const step = (direction) =>
    setChosen({ quantity: stepQuantity(quantity, unit, direction), unit });
  return (
    <BottomSheet title={item.label} onClose={onClose}>
      <Head item={item} />
      <Stepper
        lessLabel={t("shopping.lessOf", { name: item.label })}
        moreLabel={t("shopping.moreOf", { name: item.label })}
        onLess={() => step(-1)}
        onMore={() => step(1)}
        atLeast={isLeast(quantity, unit)}
      >
        <Quantity item={{ quantity, unit }} />
      </Stepper>
      <Button
        variant="primary"
        wide
        icon={Check}
        onClick={() => onAdd({ ...item, quantity, unit })}
      >
        {t("shopping.addToList")}
      </Button>
    </BottomSheet>
  );
}
