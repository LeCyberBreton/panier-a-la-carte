import { useState } from "react";

import styles from "./Prices.module.css";
import { usePriceTexts } from "./usePriceTexts.js";
import { Icon } from "../../ui/Icon.jsx";
import {
  ArrowLeftRight,
  CirclePlus,
  Info,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
} from "../../ui/icons/index.js";

// An icon and a word for each alert, never a colour alone (REF-21).
export const ALERT_ICONS = {
  new: CirclePlus,
  up: TrendingUp,
  down: TrendingDown,
  check: TriangleAlert,
  format: ArrowLeftRight,
  cheaper: Info,
};

function Alert({ alert }) {
  const { t, texts } = usePriceTexts();
  const [open, setOpen] = useState(false);
  const { code, percent, previous, product } = alert;
  const values = {
    percent: percent === undefined ? "" : texts.percent(percent),
    name: product && texts.product(product),
    price: previous && texts.unit(previous),
  };
  return (
    <li className={styles.alert}>
      <span>
        <Icon glyph={ALERT_ICONS[code]} /> {t(`prices.alert.${code}`, values)}
      </span>
      {previous && (
        <button
          type="button"
          className={styles.link}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {t(code === "cheaper" ? "prices.when" : "prices.before")}
        </button>
      )}
      {open && (
        <span className={styles.detail}>
          {t("prices.former", {
            date: texts.date(previous.date),
            price: texts.money(previous.cents),
            quantity: texts.quantity(previous.quantity, previous.unit),
          })}
        </span>
      )}
    </li>
  );
}

/**
 * What is worth saying about a price. It never gets in the way of typing
 * (REF-23); the former price is one touch away (REF-22).
 * @param {{alerts: object[]}} props What priceAlerts returned.
 */
export function AlertList({ alerts }) {
  return (
    <div role="status">
      <ul className={styles.list}>
        {alerts.map((alert) => (
          <Alert key={alert.code} alert={alert} />
        ))}
      </ul>
    </div>
  );
}
