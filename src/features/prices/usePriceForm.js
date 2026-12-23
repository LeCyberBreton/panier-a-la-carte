import { useState } from "react";

import { priceAlerts } from "../../domain/prices/alerts.js";
import { productsFor } from "../../domain/prices/history.js";
import { readPriceDraft } from "../../domain/prices/priceDraft.js";
import { draftFor, draftOfRecord } from "./priceForm.js";
import { usePriceTexts } from "./usePriceTexts.js";

// What the price being typed would be worth saying, as soon as it can be read.
function liveAlerts({
  read,
  selected,
  item,
  draft,
  data,
  record,
  at,
  storeId,
}) {
  if (!read.ok) {
    return [];
  }
  const product = selected?.product ?? {
    id: null,
    label: item.label,
    byWeight: draft.byWeight,
  };
  const price = { ...read.content, id: record?.id, date: record?.date ?? at };
  const known = { ...data, product };
  return priceAlerts({ ...price, storeId }, known);
}

/**
 * The state of the price sheet: the product, the fields, a price being
 * corrected.
 * @param {{item: object, data: {products: object[], records: object[],
 *   threshold: number, storeId: string|null}, productId?: string}} options
 *   The item, what is known, and a product chosen beforehand.
 */
export function usePriceForm({ item, data, productId }) {
  const { texts } = usePriceTexts();
  const choices = productsFor(item.label, data.products, data.records);
  const find = (id) => choices.find((one) => one.product.id === id);
  const [chosen, setChosen] = useState(
    () => productId ?? choices[0]?.product.id ?? null,
  );
  const [draft, setDraft] = useState(() => draftFor(find(chosen), item, texts));
  const [record, setRecord] = useState(null);
  const [error, setError] = useState(null);
  const [recordStore, setRecordStore] = useState(null);
  const storeId = record ? recordStore : data.storeId;
  const [at] = useState(() => new Date().toISOString());
  const selected = find(chosen);

  const restart = (id, next, edited = null) => {
    setChosen(id);
    setDraft(next);
    setRecord(edited);
    setError(null);
  };
  const read = readPriceDraft(draft);
  const known = { read, selected, item, draft, data, record, at, storeId };

  return {
    ...{ choices, selected, draft, setDraft, record, error, setError, read },
    ...{ storeId, moveRecord: (id) => setRecordStore(id || null) },
    alerts: liveAlerts(known),
    choose: (id) => restart(id, draftFor(find(id), item, texts)),
    correct(edited) {
      const { product } = find(edited.productId);
      const next = draftOfRecord(edited, product, texts);
      restart(product.id, next, edited);
      setRecordStore(edited.storeId);
    },
  };
}
