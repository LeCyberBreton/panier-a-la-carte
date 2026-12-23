import { useState } from "react";
import { useTranslation } from "react-i18next";

import { parseCents } from "../../domain/prices/priceDraft.js";
import { Button } from "../../ui/components/Button.jsx";
import { Field } from "../../ui/components/Field.jsx";
import { X } from "../../ui/icons/index.js";
import styles from "./Receipt.module.css";

const BLANK = { label: "", price: "" };
const newId = () => globalThis.crypto.randomUUID();

// Asks for a line of the receipt that was not bought (PRX-22).
function ExtraForm({ onAdd }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(BLANK);
  const [wrong, setWrong] = useState(false);
  const input = (name, label, mode) => (
    <Field label={t(label)}>
      {(ids) => (
        <input
          {...ids}
          inputMode={mode}
          value={draft[name]}
          onChange={(event) =>
            setDraft({ ...draft, [name]: event.target.value })
          }
        />
      )}
    </Field>
  );
  const submit = (event) => {
    event.preventDefault();
    const label = draft.label.trim();
    const cents = parseCents(draft.price);
    setWrong(!label || cents === null);
    if (label && cents !== null) {
      onAdd({ id: newId(), label, cents });
      setDraft(BLANK);
    }
  };
  return (
    <form onSubmit={submit} className={styles.extraForm}>
      {input("label", "receipt.extraLabel", "text")}
      {input("price", "receipt.extraPrice", "decimal")}
      {wrong && <p role="alert">{t("receipt.errorExtra")}</p>}
      <Button type="submit">{t("receipt.addExtra")}</Button>
    </form>
  );
}

/**
 * The lines of the receipt that were not bought, and the way to add one.
 * @param {{extras: {id: string, label: string, cents: number}[], texts: object,
 *   onChange: (extras: object[]) => void}} props
 */
export function ExtraLines({ extras, texts, onChange }) {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="receipt-extras">
      <h2 id="receipt-extras">{t("receipt.extras")}</h2>
      <ul className={styles.lines}>
        {extras.map((extra) => (
          <li key={extra.id} className={styles.head}>
            <span>{extra.label}</span>
            <span className={styles.amount}>{texts.money(extra.cents)}</span>
            <Button
              variant="quiet"
              icon={X}
              label={t("receipt.removeExtra", { name: extra.label })}
              onClick={() =>
                onChange(extras.filter(({ id }) => id !== extra.id))
              }
            />
          </li>
        ))}
      </ul>
      <ExtraForm onAdd={(extra) => onChange([...extras, extra])} />
    </section>
  );
}
