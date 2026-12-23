import { useTranslation } from "react-i18next";

import { useState } from "react";

import { priceHistory } from "../../domain/prices/catalogue.js";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { useRemoval } from "../shopping/useRemoval.js";
import styles from "./Catalogue.module.css";
import { CorrectionSheet } from "./CorrectionSheet.jsx";
import { pricesAddress } from "./pricesAddress.js";
import { PriceLine } from "./PriceLine.jsx";
import { ShownStore } from "./ShownStore.jsx";
import { usePriceData } from "./usePriceData.js";
import { usePriceTexts } from "./usePriceTexts.js";
import { BackLink } from "../../ui/components/BackLink.jsx";

// The prices of the product, each one to correct or delete (REF-15).
function PriceList({ data, product, history, prices, run }) {
  const { t } = usePriceTexts();
  const [corrected, setCorrected] = useState(null);
  const removal = useRemoval(prices, run);
  const { stores } = data;
  return (
    <>
      <ul className={styles.list}>
        {history.map((entry) => (
          <PriceLine
            key={entry.record.id}
            entry={entry}
            stores={stores}
            onCorrect={setCorrected}
            onRemove={removal.remove}
          />
        ))}
      </ul>
      <UndoNotice
        message={removal.removed && t("prices.removed")}
        action={t("shopping.undo")}
        onUndo={removal.undo}
      />
      {corrected && (
        <CorrectionSheet
          record={corrected}
          product={product}
          stores={stores}
          onSave={(content) => run(() => prices.update(corrected.id, content))}
          onClose={() => setCorrected(null)}
        />
      )}
    </>
  );
}

function History({ data, product, storeId, prices, run }) {
  const { t, texts } = usePriceTexts();
  const { records, stores, threshold } = data;
  const options = { storeId, threshold };
  const history = priceHistory(records, product.id, options);
  return (
    <>
      <h1>{product.label}</h1>
      <p>{texts.product(product)}</p>
      <ShownStore
        stores={stores}
        storeId={storeId}
        address={(id) => pricesAddress(id, product.id)}
      />
      <h2 className={styles.article}>{t("catalogue.history")}</h2>
      {history.length === 0 && <p>{t("catalogue.emptyStore")}</p>}
      <PriceList {...{ data, product, history, prices, run }} />
    </>
  );
}

/**
 * The dated prices of a product, with how each one moved (REF-31).
 * @param {{shopping: object, storeId: string|null, productId: string}} props
 */
export function ProductScreen({ shopping, storeId, productId }) {
  const { t } = useTranslation();
  const { value, loaded, error, run } = usePriceData(shopping);
  const product = value?.products.find((one) => one.id === productId);
  const known = value?.stores.some((store) => store.id === storeId);
  const shown = known ? storeId : null;
  return (
    <>
      <BackLink href={pricesAddress(shown)}>
        {t("catalogue.backToProducts")}
      </BackLink>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && !product && <p>{t("catalogue.notFound")}</p>}
      {product && (
        <History
          data={value}
          product={product}
          storeId={shown}
          prices={shopping.prices}
          run={run}
        />
      )}
    </>
  );
}
