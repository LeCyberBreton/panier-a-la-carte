import { useTranslation } from "react-i18next";

import { priceCatalogue } from "../../domain/prices/catalogue.js";
import styles from "./Catalogue.module.css";
import { ChangeText } from "./ChangeText.jsx";
import { pricesAddress } from "./pricesAddress.js";
import { ShownStore } from "./ShownStore.jsx";
import { storeName } from "./storeName.js";
import { usePriceData } from "./usePriceData.js";
import { usePriceTexts } from "./usePriceTexts.js";
import { WeeklyTotals } from "./WeeklyTotals.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";

function ProductRow({ entry, stores, storeId }) {
  const { t, texts } = usePriceTexts();
  const { product, record, change } = entry;
  const where = record.storeId && storeName(record.storeId, stores, t);
  return (
    <li>
      <a className={styles.row} href={pricesAddress(storeId, product.id)}>
        <span>
          {texts.product(product)}
          <span className={styles.detail}>
            {[texts.unit(record), where].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span className={styles.amount}>
          <strong>{texts.money(record.cents)}</strong>
          <span className={styles.detail}>
            <ChangeText change={change} />
          </span>
        </span>
      </a>
    </li>
  );
}

function Catalogue({ data, storeId }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const { threshold } = data;
  const groups = priceCatalogue(data, { storeId, threshold, language });
  if (groups.length === 0) {
    return <p>{t(storeId ? "catalogue.emptyStore" : "catalogue.empty")}</p>;
  }
  return groups.map((group) => (
    <section key={group.key} aria-label={group.label}>
      <h2 className={styles.article}>{group.label}</h2>
      <ul className={styles.list}>
        {group.entries.map((entry) => (
          <ProductRow
            key={entry.product.id}
            entry={entry}
            stores={data.stores}
            storeId={storeId}
          />
        ))}
      </ul>
    </section>
  ));
}

/**
 * What was spent each week, then every product with its last price and
 * unit price (REF-30, PRX-30).
 * @param {{shopping: object, storeId: string|null}} props The repositories,
 *   and the store looked at.
 */
export function ProductsScreen({ shopping, storeId }) {
  const { t } = useTranslation();
  const { value, loaded, error } = usePriceData(shopping);
  // A store removed since is not a filter any more.
  const known = value?.stores.some((store) => store.id === storeId);
  const shown = known ? storeId : null;
  return (
    <>
      <BackLink href="#/shopping">{t("catalogue.back")}</BackLink>
      <h1>{t("catalogue.title")}</h1>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && (
        <>
          <ShownStore
            stores={value.stores}
            storeId={shown}
            address={pricesAddress}
          />
          <WeeklyTotals data={value} storeId={shown} />
          <Catalogue data={value} storeId={shown} />
        </>
      )}
    </>
  );
}
