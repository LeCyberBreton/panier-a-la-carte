import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { INPUT_UNIT_NAMES } from "../../domain/shopping/quantity.js";
import { Button } from "../../ui/components/Button.jsx";
import { Field } from "./Field.jsx";
import { draftOf, readDraft, SHOP_UNIT } from "./itemDraftOf.js";
import { NameInput } from "./NameInput.jsx";
import { PlaceFields } from "./PlaceFields.jsx";
import { manyName } from "./shopUnits.js";
import styles from "./Shopping.module.css";
import suggestions from "./Suggestions.module.css";

// The name, and the foods offered for it (CRS-15).
function Name({ draft, set, entries, onPicked }) {
  return (
    <Field name="label" className={suggestions.full}>
      {(id) => (
        <NameInput
          id={id}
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

function Fields({ draft, set, entries, shopName }) {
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
        {...{ draft, set, entries }}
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
            {shopName && <option value={SHOP_UNIT}>{shopName}</option>}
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
 * The fields of an item, to change it (CRS-06).
 * @param {{item: object, stores: object[], action: string,
 *   onSubmit: (content: object) => void, entries?: object[],
 *   children?: import("react").ReactNode}} props The item,
 *   the stores it can be bought in, the foods to offer,
 *   the text of the button, and other buttons of the form.
 */
export function ItemForm(props) {
  const { item, stores, action, onSubmit } = props;
  const { t, i18n } = useTranslation();
  const start = () => draftOf(item, stores, i18n.resolvedLanguage);
  const [draft, setDraft] = useState(start);
  const [error, setError] = useState(null);

  const submit = (event) => {
    event.preventDefault();
    const read = readDraft(draft, item, start());
    setError(read.ok ? null : read.error);
    if (read.ok) {
      const aisle = draft.aisle || null;
      const storeId = draft.storeId || null;
      onSubmit({ ...read.content, aisle, storeId });
    }
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <Fields
        draft={draft}
        set={setDraft}
        entries={props.entries}
        shopName={manyName(item, i18n.resolvedLanguage)}
      />
      <PlaceFields draft={draft} set={setDraft} stores={stores} />
      <Button type="submit" variant="primary" wide>
        {action}
      </Button>
      {props.children}
      {error && (
        <p role="alert" className={styles.error}>
          {t(`shopping.error.${error}`)}
        </p>
      )}
    </form>
  );
}
