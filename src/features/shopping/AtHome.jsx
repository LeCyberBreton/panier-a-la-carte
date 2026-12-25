import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Icon } from "../../ui/Icon.jsx";
import { ChevronRight, House, Plus } from "../../ui/icons/index.js";
import { asAsked } from "./shopUnits.js";
import styles from "./AtHome.module.css";
import { ItemImage } from "./ItemImage.jsx";
import { Quantity } from "./Quantity.jsx";

// Named in the band; the others are read in the sheet.
const NAMED = 3;

function Food({ food, onAdd }) {
  const { t } = useTranslation();
  return (
    <li className={styles.food}>
      <ItemImage item={food} />
      <span className={styles.name}>
        <strong>{food.label}</strong> <Quantity item={asAsked(food)} />
      </span>
      <Button
        compact
        icon={Plus}
        aria-label={t("shopping.addRecurring", { name: food.label })}
        onClick={onAdd}
      >
        {t("shopping.add")}
      </Button>
    </li>
  );
}

// "Already at home? Salt, olive oil, pepper…"
function Band({ foods, onOpen }) {
  const { t } = useTranslation();
  const names = foods
    .slice(0, NAMED)
    .map(({ label }) => label)
    .join(", ");
  return (
    <button
      type="button"
      className={styles.band}
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <Icon glyph={House} />
      <span className={styles.name}>
        {t("shopping.atHome")}{" "}
        <strong className={styles.foodNames}>
          {foods.length > NAMED ? `${names}…` : names}
        </strong>
      </span>
      <Icon glyph={ChevronRight} />
    </button>
  );
}

/**
 * The foods the week needs that were left out of the list as always at home
 * (CRS-03): one line that names them, and a sheet to add those that ran out.
 * @param {{foods: object[], onAdd: (food: object) => void}} props The foods
 *   not on the list, and how to add one.
 */
export function AtHome({ foods, onAdd }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  if (foods.length === 0) {
    return null;
  }
  return (
    <>
      <Band foods={foods} onOpen={() => setOpen(true)} />
      {open && (
        <BottomSheet
          closable
          title={t("shopping.atHome")}
          onClose={() => setOpen(false)}
        >
          <p>{t("shopping.atHomeHelp")}</p>
          <ul className={styles.foods}>
            {foods.map((food) => (
              <Food
                key={`${food.ingredientId}|${food.unit}`}
                food={food}
                onAdd={() => onAdd(food)}
              />
            ))}
          </ul>
        </BottomSheet>
      )}
    </>
  );
}
