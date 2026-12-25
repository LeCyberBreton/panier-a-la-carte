import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { CheapestNote } from "./CheapestNote.jsx";
import { HomeToggle } from "./HomeToggle.jsx";
import { ItemForm } from "./ItemForm.jsx";
import { ItemImage } from "./ItemImage.jsx";
import { MealsNote } from "./MealsNote.jsx";
import { Quantity } from "./Quantity.jsx";
import { RecurringStar } from "./RecurringStar.jsx";
import { ShopWeight } from "./ShopWeight.jsx";
import { StatusNote } from "./StatusNote.jsx";
import { WatchNote } from "./WatchNote.jsx";
import styles from "./ItemRow.module.css";

// What is worth knowing about an item, then what can be changed in it: its
// meals and its cheapest store are read here, not in the list (LIS-01).
function ItemSheet(props) {
  const { item, stores, known, recurring, onRecurring, onChange } = props;
  const { t } = useTranslation();
  return (
    <BottomSheet closable title={item.label} onClose={props.onClose}>
      <div className={styles.details}>
        <MealsNote meals={item.meals} />
        <ShopWeight item={item} />
        <CheapestNote item={item} stores={stores} known={known} />
      </div>
      <ItemForm
        item={item}
        stores={stores}
        entries={known.ingredients}
        action={t("shopping.confirm")}
        onSubmit={(content) => {
          props.onClose();
          onChange(content);
        }}
      >
        <RecurringStar
          item={item}
          recurring={recurring}
          onToggle={onRecurring}
        />
        <HomeToggle
          item={item}
          pantry={known.pantry}
          onToggle={props.onAtHome}
        />
        <IconAction
          kind="remove"
          label={t("shopping.removeNamed", { name: item.label })}
          onClick={props.onRemove}
        />
      </ItemForm>
    </BottomSheet>
  );
}

/**
 * One item of a list on one line: its drawing (SIM-01), its name and its
 * quantity. Touching the line anywhere opens what else there is to know and
 * to change. Only a food to watch (JRN-36) and an item already dealt with add
 * words under the name.
 * @param {{item: object, stores: object[],
 *   known: {products: object[], records: object[]},
 *   recurring: boolean, onRecurring: () => void,
 *   onAtHome: (on: boolean) => void,
 *   onChange: (content: object) => void, onRemove: () => void}} props The
 *   item, the stores, the prices noted and what can be done.
 */
export function ItemRow(props) {
  const { item, known } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <li className={styles.item}>
      <ItemImage item={item} />
      <span className={styles.words}>
        <button
          type="button"
          className={styles.name}
          aria-label={t("shopping.editNamed", { name: item.label })}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          {item.label}
        </button>{" "}
        <WatchNote names={known.watched?.[item.ingredientId]} />
        <StatusNote item={item} />
      </span>
      <span className={styles.amount}>
        <Quantity item={item} />
      </span>
      {open && <ItemSheet {...props} onClose={() => setOpen(false)} />}
    </li>
  );
}
