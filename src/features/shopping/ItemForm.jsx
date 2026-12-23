import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { readItemDraft } from "../../domain/shopping/itemDraft.js";
import { INPUT_UNIT_NAMES } from "../../domain/shopping/quantity.js";
import { Button } from "../../ui/components/Button.jsx";
import { Field } from "./Field.jsx";
import { draftOf, EMPTY } from "./itemDraftOf.js";
import { NameInput } from "./NameInput.jsx";
import { PlaceFields } from "./PlaceFields.jsx";
import styles from "./Shopping.module.css";
import suggestions from "./Suggestions.module.css";

// Empty since an item was sent: a second tap has nothing to send.
const SENT = { ...EMPTY };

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

// Changing an item is all its sheet is for; adding one is not the main action
// of the list.
const Submit = ({ changing, children }) => (
  <Button
    type="submit"
    variant={changing ? "primary" : "secondary"}
    wide={changing}
  >
    {children}
  </Button>
);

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
      <Submit changing={Boolean(item)}>{action}</Submit>
      {props.children}
      {error && (
        <p role="alert" className={styles.error}>
          {t(`shopping.error.${error}`)}
        </p>
      )}
    </form>
  );
}
