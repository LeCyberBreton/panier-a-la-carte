import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { readItemDraft } from "../../domain/shopping/itemDraft.js";
import { storeOf } from "../../domain/shopping/storeFilter.js";
import {
  INPUT_UNIT_NAMES,
  toShownQuantity,
} from "../../domain/shopping/quantity.js";
import { Field } from "./Field.jsx";
import { NameInput } from "./NameInput.jsx";
import { PlaceFields } from "./PlaceFields.jsx";
import styles from "./Shopping.module.css";
import suggestions from "./Suggestions.module.css";

const EMPTY = { label: "", quantity: "", unit: "piece" };
// Empty since an item was sent: a second tap has nothing to send.
const SENT = { ...EMPTY };

function draftOf(item, stores, language) {
  if (!item) {
    return EMPTY;
  }
  const place = {
    aisle: item.aisle ?? "",
    storeId: storeOf(item, stores)?.id ?? "",
  };
  if (item.quantity === null) {
    return { ...EMPTY, ...place, label: item.label };
  }
  const { value, unit } = toShownQuantity(item.quantity, item.unit);
  const format = new Intl.NumberFormat(language, {
    useGrouping: false,
    maximumFractionDigits: 3,
  });
  const quantity = format.format(value);
  return { ...place, label: item.label, quantity, unit };
}

// The name, and the foods offered for it (CRS-15).
function Name({ draft, set, labelRef, entries, onPicked }) {
  return (
    <Field name="label" className={suggestions.full}>
      {(id) => (
        <NameInput
          id={id}
          ref={labelRef}
          className={styles.field}
          entries={entries}
          value={draft.label}
          onText={(label) => set({ ...draft, label })}
          onPick={(label) => {
            set({ ...draft, label });
            onPicked();
          }}
        />
      )}
    </Field>
  );
}

function Fields({ draft, set, labelRef, entries }) {
  const quantityRef = useRef(null);
  const { t } = useTranslation();
  const common = (name) => ({
    className: styles.field,
    value: draft[name],
    onChange: (event) => set({ ...draft, [name]: event.target.value }),
  });
  return (
    <>
      <Name
        {...{ draft, set, labelRef, entries }}
        onPicked={() => quantityRef.current.focus()}
      />
      <Field name="quantity" className={styles.narrow}>
        {(id) => (
          <input
            id={id}
            ref={quantityRef}
            inputMode="decimal"
            {...common("quantity")}
          />
        )}
      </Field>
      <Field name="unit" className={styles.narrow}>
        {(id) => (
          <select id={id} {...common("unit")}>
            {INPUT_UNIT_NAMES.map((unit) => (
              <option key={unit} value={unit}>
                {t(`unitNames.${unit}`)}
              </option>
            ))}
          </select>
        )}
      </Field>
    </>
  );
}

/**
 * The fields of an item, to add a new one or to change one (CRS-06).
 * @param {{item?: object, stores?: object[], action: string,
 *   onSubmit: (content: object) => void, entries?: object[],
 *   children?: import("react").ReactNode}} props The item to change if any,
 *   the stores it can be bought in, the foods to offer,
 *   the text of the button, and other buttons of the form.
 */
export function ItemForm(props) {
  const { item, stores = [], action, onSubmit } = props;
  const { t, i18n } = useTranslation();
  const start = () => draftOf(item, stores, i18n.resolvedLanguage);
  const [draft, setDraft] = useState(start);
  const [error, setError] = useState(null);
  const labelRef = useRef(null);

  const submit = (event) => {
    event.preventDefault();
    const read = readItemDraft(draft);
    setError(read.ok || draft === SENT ? null : read.error);
    if (read.ok) {
      // Ready for the next item: adding several in a row takes no extra tap.
      setDraft(SENT);
      labelRef.current.focus();
      const place = item && {
        aisle: draft.aisle || null,
        storeId: draft.storeId || null,
      };
      onSubmit({ ...read.content, ...place });
    }
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <Fields {...{ draft, labelRef }} set={setDraft} entries={props.entries} />
      {item && <PlaceFields draft={draft} set={setDraft} stores={stores} />}
      <button type="submit" className={styles.button}>
        {action}
      </button>
      {props.children}
      {error && (
        <p role="alert" className={styles.error}>
          {t(`shopping.error.${error}`)}
        </p>
      )}
    </form>
  );
}
