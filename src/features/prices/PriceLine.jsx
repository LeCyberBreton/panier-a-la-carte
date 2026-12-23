import { IconAction } from "../../ui/components/IconAction.jsx";
import styles from "./Catalogue.module.css";
import { ChangeText } from "./ChangeText.jsx";
import { storeName } from "./storeName.js";
import { usePriceTexts } from "./usePriceTexts.js";

function LineActions({ record, onCorrect, onRemove }) {
  const { t, texts } = usePriceTexts();
  const date = texts.date(record.date);
  const action = (key, named, onClick) => (
    <button
      type="button"
      className={styles.action}
      aria-label={t(`catalogue.${named}`, { date })}
      onClick={() => onClick(record)}
    >
      {t(`prices.${key}`)}
    </button>
  );
  return (
    <span className={styles.actions}>
      {action("correct", "correctPrice", onCorrect)}
      <IconAction
        kind="remove"
        label={t("catalogue.deletePrice", { date })}
        onClick={() => onRemove(record)}
      />
    </span>
  );
}

/**
 * One price of the history: when, where, how much and how it moved.
 * @param {{entry: {record: object, change: object}, stores: object[],
 *   onCorrect: (record: object) => void,
 *   onRemove: (record: object) => void}} props
 */
export function PriceLine({ entry, stores, onCorrect, onRemove }) {
  const { t, texts } = usePriceTexts();
  const { record, change } = entry;
  const where = storeName(record.storeId, stores, t);
  const date = texts.date(record.date);
  return (
    <li className={styles.line}>
      <span>
        {[date, where].join(" · ")}
        <span className={styles.detail}>
          {t("catalogue.paidFor", {
            price: texts.money(record.cents),
            quantity: texts.quantity(record.quantity, record.unit),
          })}
        </span>
        {record.discountCents > 0 && (
          <span className={styles.detail}>
            {t("catalogue.discount", {
              price: texts.money(record.discountCents),
            })}
          </span>
        )}
      </span>
      <span className={styles.amount}>
        <strong>{texts.unit(record)}</strong>
        <span className={styles.detail}>
          <ChangeText change={change} />
        </span>
        <LineActions record={record} {...{ onCorrect, onRemove }} />
      </span>
    </li>
  );
}
