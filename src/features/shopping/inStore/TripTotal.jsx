import { useTranslation } from "react-i18next";

import { priceTexts } from "../../prices/format.js";
import styles from "./InStore.module.css";

/**
 * Tells whether the running total is worth showing: once a price is known,
 * and only when prices are noted while shopping (P5, ALG-04).
 * @param {{cents: number, estimated: number}} total The running total.
 * @param {boolean} priceEntry Whether prices are noted while shopping.
 * @returns {boolean} True when it is shown.
 */
export function showsTotal(total, priceEntry) {
  return priceEntry && (total.cents > 0 || total.estimated > 0);
}

/**
 * The running total of the trip, kept short (PRX-01, P5): how many taken
 * items have no price (PRX-02), and the estimated prices counted (PRX-03).
 * @param {{total: {cents: number, missing: number, estimated: number}}} props
 */
export function TripTotal({ total }) {
  const { t, i18n } = useTranslation();
  const texts = priceTexts(t, i18n.resolvedLanguage);
  const notes = [
    total.missing > 0 && t("inStore.partial", { count: total.missing }),
    total.estimated > 0 && t("inStore.estimated", { count: total.estimated }),
  ].filter(Boolean);
  return (
    <p className={styles.total}>
      <strong>
        {t("inStore.total", { amount: texts.money(total.cents) })}
      </strong>
      {notes.length > 0 && ` · ${notes.join(" · ")}`}
    </p>
  );
}
