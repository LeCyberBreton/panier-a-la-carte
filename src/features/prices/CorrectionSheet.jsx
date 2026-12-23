import { useState } from "react";

import { readPriceDraft } from "../../domain/prices/priceDraft.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import controls from "../shopping/inStore/Controls.module.css";
import { draftOfRecord } from "./priceForm.js";
import { PriceFields } from "./PriceFields.jsx";
import { StoreChoice } from "./StoreChoice.jsx";
import { usePriceTexts } from "./usePriceTexts.js";

/**
 * Corrects a price noted earlier, from the history of its product (REF-15).
 * @param {{record: object, product: object, stores: object[],
 *   onSave: (content: object) => Promise<boolean>, onClose: () => void}} props
 *   The price, its product and the stores that exist.
 */
export function CorrectionSheet({ record, product, stores, onSave, onClose }) {
  const { t, texts } = usePriceTexts();
  const [draft, setDraft] = useState(() =>
    draftOfRecord(record, product, texts),
  );
  const [storeId, setStoreId] = useState(record.storeId);
  const [error, setError] = useState(null);
  const submit = async (event) => {
    event.preventDefault();
    const read = readPriceDraft(draft);
    setError(read.ok ? null : read.error);
    if (read.ok && (await onSave({ ...read.content, storeId }))) {
      onClose();
    }
  };
  return (
    <BottomSheet
      title={t("catalogue.correctTitle", { name: product.label })}
      onClose={onClose}
    >
      <form className={controls.sheet} onSubmit={submit} noValidate>
        {stores.length > 0 && (
          <StoreChoice
            stores={stores}
            storeId={storeId}
            onChange={(id) => setStoreId(id || null)}
          />
        )}
        <PriceFields draft={draft} set={setDraft} isNew={false} focusPrice />
        {error && <p role="alert">{t(`prices.error.${error}`)}</p>}
        <button type="submit" className={controls.primary}>
          {t("prices.correctSave")}
        </button>
        <button type="button" className={controls.plain} onClick={onClose}>
          {t("shopping.cancel")}
        </button>
      </form>
    </BottomSheet>
  );
}
