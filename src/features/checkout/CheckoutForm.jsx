import { useState } from "react";
import { useTranslation } from "react-i18next";

import { parseCents } from "../../domain/prices/priceDraft.js";
import { Button } from "../../ui/components/Button.jsx";
import { Field } from "../../ui/components/Field.jsx";
import { showsTotal, TripTotal } from "../shopping/inStore/TripTotal.jsx";
import styles from "./Checkout.module.css";

// Reads the two amounts; the discount may stay empty (PRX-06, PRX-07).
function readAmounts(draft) {
  const paidCents = parseCents(draft.paid);
  if (paidCents === null) {
    return { error: "errorPaid" };
  }
  const discountCents = draft.discount.trim() ? parseCents(draft.discount) : 0;
  if (discountCents === null) {
    return { error: "errorDiscount" };
  }
  return { amounts: { paidCents, discountCents } };
}

// One amount, under its label, with the numeric keypad (PRX-07).
function Amount({ label, error, value, onChange }) {
  return (
    <Field label={label} error={error}>
      {(ids) => (
        <input
          {...ids}
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

/**
 * Asks for the amount paid and an optional discount on the total.
 * @param {{total: object, onDone: (amounts: {paidCents: number,
 *   discountCents: number}) => void}} props What is expected, and what to do
 *   with the amounts read.
 */
export function CheckoutForm({ total, onDone }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState({ paid: "", discount: "" });
  const [error, setError] = useState(null);
  const amount = (name, label, key) => (
    <Amount
      label={t(label)}
      error={error === key ? t(`checkout.${key}`) : null}
      value={draft[name]}
      onChange={(value) => setDraft({ ...draft, [name]: value })}
    />
  );
  const submit = (event) => {
    event.preventDefault();
    const read = readAmounts(draft);
    setError(read.error ?? null);
    if (read.amounts) {
      onDone(read.amounts);
    }
  };
  return (
    <form className={styles.form} onSubmit={submit}>
      {showsTotal(total, true) && <TripTotal total={total} />}
      {amount("paid", "checkout.paid", "errorPaid")}
      {amount("discount", "checkout.discount", "errorDiscount")}
      <Button type="submit" variant="primary" wide>
        {t("checkout.validate")}
      </Button>
    </form>
  );
}
