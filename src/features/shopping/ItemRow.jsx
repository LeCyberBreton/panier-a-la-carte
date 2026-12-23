import { useState } from "react";
import { useTranslation } from "react-i18next";

import { IconAction } from "../../ui/components/IconAction.jsx";
import { ItemForm } from "./ItemForm.jsx";
import { ItemImage } from "./ItemImage.jsx";
import { ItemSummary } from "./ItemSummary.jsx";
import { RecurringStar } from "./RecurringStar.jsx";
import parts from "./Parts.module.css";
import styles from "./Shopping.module.css";

// Marking as recurring and deleting are offered while the item is changed,
// away from the everyday taps: the row keeps one button (SIM-12).
function EditRow(props) {
  const { item, stores, entries, onDone, onChange, onRemove, star } = props;
  const { t } = useTranslation();
  return (
    <li className={styles.row}>
      <ItemForm
        item={item}
        stores={stores}
        entries={entries}
        action={t("shopping.confirm")}
        onSubmit={(content) => {
          onDone();
          onChange(content);
        }}
      >
        <button type="button" className={styles.button} onClick={onDone}>
          {t("shopping.cancel")}
        </button>
        {star}
        <IconAction
          kind="remove"
          label={t("shopping.removeNamed", { name: item.label })}
          onClick={onRemove}
        />
      </ItemForm>
    </li>
  );
}

// The item as it is read: its drawing, its summary and one button.
function ShownRow({ item, stores, storeName, known, onEdit }) {
  const { t } = useTranslation();
  return (
    <li className={styles.item}>
      <ItemImage item={item} />
      <ItemSummary
        item={item}
        stores={stores}
        storeName={storeName}
        known={known}
      />
      <span className={parts.actions}>
        <IconAction
          kind="edit"
          label={t("shopping.editNamed", { name: item.label })}
          onClick={onEdit}
        />
      </span>
    </li>
  );
}

/**
 * One item of a list, with its drawing (SIM-01), which can be changed in
 * place or removed.
 * @param {{item: object, stores: object[], storeName?: string,
 *   known?: {products: object[], records: object[]},
 *   recurring?: boolean, onRecurring?: () => void,
 *   onChange: (content: object) => void, onRemove: () => void}} props The
 *   item, the stores, the store to name beside it and what can be done.
 */
export function ItemRow(props) {
  const { item, stores, recurring, onRecurring, onChange, onRemove } = props;
  const [editing, setEditing] = useState(false);
  if (!editing) {
    return <ShownRow {...props} onEdit={() => setEditing(true)} />;
  }
  return (
    <EditRow
      item={item}
      stores={stores}
      entries={props.known?.ingredients}
      onDone={() => setEditing(false)}
      onChange={onChange}
      onRemove={onRemove}
      star={
        <RecurringStar
          item={item}
          recurring={recurring}
          onToggle={onRecurring}
        />
      }
    />
  );
}
