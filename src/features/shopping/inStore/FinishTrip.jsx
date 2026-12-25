import { useState } from "react";
import { useTranslation } from "react-i18next";

import { parseCents } from "../../../domain/prices/priceDraft.js";
import { Button } from "../../../ui/components/Button.jsx";
import { Card } from "../../../ui/components/Card.jsx";
import { Choices } from "../../../ui/components/Choices.jsx";
import { Field } from "../../../ui/components/Field.jsx";
import { Check, ChevronLeft } from "../../../ui/icons/index.js";
import { ItemImage } from "../ItemImage.jsx";
import styles from "./End.module.css";

// What was not taken: another one may have been bought instead (CRS-36).
function NotTaken({ items, onReplace }) {
  const { t } = useTranslation();
  return (
    <Card as="section" aria-labelledby="not-taken">
      <h2 id="not-taken" className={styles.heading}>
        {t("inStore.notTaken", { count: items.length })}
      </h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.row}>
            <ItemImage item={item} />
            <div className={styles.name}>
              {item.label}
              <Button
                variant="quiet"
                aria-label={t("inStore.replacedNamed", { name: item.label })}
                aria-haspopup="dialog"
                onClick={() => onReplace(item)}
              >
                {t("inStore.replaced")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// What becomes of them: bought next time, or nothing.
function Becomes({ value, onChange }) {
  const { t } = useTranslation();
  const options = ["keep", "forget"].map((one) => ({
    value: one,
    label: t(`inStore.${one}`),
  }));
  const label = t("inStore.leftQuestion");
  return <Choices {...{ label, options, value, onChange }} />;
}

function Paid({ value, onChange, wrong }) {
  const { t } = useTranslation();
  return (
    <Field
      label={t("inStore.paidTotal")}
      error={wrong ? t("checkout.errorPaid") : null}
    >
      {(ids) => (
        <input
          {...ids}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

/**
 * Ends a trip with items left (CRS-52): what becomes of them, and what was
 * paid if one wishes to note it (PRX-07).
 * @param {{left: object[], onReplace: (item: object) => void,
 *   onBack: () => void,
 *   onFinish: (choice: {keep: boolean, paidCents: number|null}) => void}}
 *   props The items not taken, what says that one was replaced, the way back
 *   to the trip, and what ends it.
 */
export function FinishTrip({ left, onReplace, onBack, onFinish }) {
  const { t } = useTranslation();
  const [choice, setChoice] = useState("keep");
  const [paid, setPaid] = useState("");
  const [wrong, setWrong] = useState(false);
  const submit = (event) => {
    event.preventDefault();
    const paidCents = paid.trim() ? parseCents(paid) : null;
    const isWrong = Boolean(paid.trim()) && paidCents === null;
    setWrong(isWrong);
    if (!isWrong) {
      onFinish({ keep: choice === "keep", paidCents });
    }
  };
  return (
    <form className={styles.finish} onSubmit={submit}>
      <div className={styles.head}>
        <Button variant="quiet" icon={ChevronLeft} onClick={onBack}>
          {t("inStore.back")}
        </Button>
        <h1>{t("inStore.finish")}</h1>
      </div>
      {left.length > 0 && (
        <>
          <NotTaken items={left} onReplace={onReplace} />
          <Becomes value={choice} onChange={setChoice} />
        </>
      )}
      <Paid value={paid} onChange={setPaid} wrong={wrong} />
      <div className={styles.dock}>
        <Button type="submit" variant="primary" wide icon={Check}>
          {t("inStore.finishTrip")}
        </Button>
      </div>
    </form>
  );
}
