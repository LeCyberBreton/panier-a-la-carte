import { Fragment } from "react";

import { priceAlerts } from "../../domain/prices/alerts.js";
import { Icon } from "../../ui/Icon.jsx";
import { ALERT_ICONS } from "./AlertList.jsx";
import styles from "./Prices.module.css";
import { usePriceTexts } from "./usePriceTexts.js";

// The list shows changes of price only; the rest is read in the sheet.
const SHOWN = ["up", "down", "check"];
const SEPARATOR = " · ";

// What was paid and each change of price: a word for each, with its icon
// when it says how the price moved.
function summaryParts({ paid, alerts, t, texts }) {
  const changes = alerts
    .filter(({ code }) => SHOWN.includes(code))
    .map(({ code, percent }) => ({
      code,
      text: t(`prices.alert.${code}`, { percent: texts.percent(percent) }),
    }));
  return [{ text: texts.money(paid) }, ...changes];
}

function AddPrice({ item, onOpen }) {
  const { t } = usePriceTexts();
  return (
    <button
      type="button"
      className={styles.summary}
      aria-label={t("prices.addFor", { name: item.label })}
      onClick={onOpen}
    >
      {t("prices.add")}
    </button>
  );
}

/**
 * Under a taken item: what was paid and how the price moved (CRS-38), or a
 * quiet "Add a price" when none was noted: the missing price is said at the
 * till, not while shopping (P5, ALG-04). Touching it opens the price sheet.
 * @param {{item: object, data: {products: object[], records: object[],
 *   threshold: number}, onOpen: () => void}} props
 */
export function PriceSummary({ item, data, onOpen }) {
  const { t, texts } = usePriceTexts();
  const mine = data.records.filter((record) =>
    item.priceRecordIds.includes(record.id),
  );
  const paid = mine.reduce(
    (sum, record) => sum + record.cents - record.discountCents,
    0,
  );
  if (mine.length === 0) {
    return <AddPrice item={item} onOpen={onOpen} />;
  }
  const alerts = mine.flatMap((record) => {
    const product = data.products.find((one) => one.id === record.productId);
    return product ? priceAlerts(record, { ...data, product }) : [];
  });
  const parts = summaryParts({ paid, alerts, t, texts });
  const text = parts.map((part) => part.text).join(SEPARATOR);
  return (
    <button
      type="button"
      className={styles.summary}
      aria-label={t("prices.open", { name: item.label, text })}
      onClick={onOpen}
    >
      {parts.map(({ code, text: words }, index) => (
        <Fragment key={words}>
          {index > 0 && SEPARATOR}
          {code && <Icon glyph={ALERT_ICONS[code]} />}
          {code && " "}
          {words}
        </Fragment>
      ))}
    </button>
  );
}
