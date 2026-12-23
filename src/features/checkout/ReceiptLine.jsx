import { useTranslation } from "react-i18next";

import { RECEIPT_MARKS } from "../../domain/prices/receipt.js";
import { Field } from "../../ui/components/Field.jsx";
import { Quantity } from "../shopping/Quantity.jsx";
import styles from "./Receipt.module.css";

const EMPTY = { kind: "match", times: "2", ticket: "" };

// What is typed beside a mark: the times charged, or the price on the receipt.
const DETAIL = {
  repeated: { field: "times", label: "times", mode: "numeric" },
  price: { field: "ticket", label: "ticketPrice", mode: "decimal" },
};

// What was expected for the line, or why it is not sure (PRX-20, C5).
function expectedText(line, texts, t) {
  if (line.cents === null) {
    return t("receipt.noPrice");
  }
  const amount = texts.money(line.cents);
  return line.state === "estimated"
    ? `${amount} (${t("receipt.estimated")})`
    : amount;
}

// How the line shows on the receipt (PRX-21).
function MarkSelect({ name, kind, onChange }) {
  const { t } = useTranslation();
  return (
    <Field label={t("receipt.markLabel", { name })}>
      {(ids) => (
        <select
          {...ids}
          value={kind}
          onChange={(event) => onChange({ kind: event.target.value })}
        >
          {RECEIPT_MARKS.map((mark) => (
            <option key={mark} value={mark}>
              {t(`receipt.mark.${mark}`)}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

/**
 * One line the receipt should hold, and how it shows there (PRX-21): the
 * same by default (C2), or with what differs.
 * @param {{line: object, value?: object, error?: string,
 *   texts: object, onChange: (patch: object) => void}} props
 */
export function ReceiptLine({ line, value = EMPTY, error, texts, onChange }) {
  const { t } = useTranslation();
  const detail = DETAIL[value.kind];
  return (
    <li className={styles.line}>
      <p className={styles.head}>
        <span>
          {line.item.label} <Quantity item={line.item} />
        </span>
        <span className={styles.amount}>{expectedText(line, texts, t)}</span>
      </p>
      <MarkSelect
        name={line.item.label}
        kind={value.kind}
        onChange={onChange}
      />
      {detail && (
        <Field
          label={t(`receipt.${detail.label}`)}
          error={error ? t(`receipt.${error}`) : null}
        >
          {(ids) => (
            <input
              {...ids}
              inputMode={detail.mode}
              value={value[detail.field]}
              onChange={(event) =>
                onChange({ [detail.field]: event.target.value })
              }
            />
          )}
        </Field>
      )}
    </li>
  );
}
