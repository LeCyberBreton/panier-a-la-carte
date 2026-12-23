import { unitPrice } from "../../domain/prices/unitPrice.js";
import { toShownQuantity } from "../../domain/shopping/quantity.js";

const EMPTY = {
  price: "",
  quantity: "1",
  unit: "piece",
  discount: "",
  perMeasure: false,
  brand: "",
  byWeight: false,
};

function amountFields(quantity, unit, texts) {
  if (quantity === null || quantity === undefined) {
    return {};
  }
  const shown = toShownQuantity(quantity, unit);
  return { quantity: texts.decimal(shown.value), unit: shown.unit };
}

// The price per kilo or litre is kept, only the weight is asked (REF-11).
function weighedDraft(product, last, texts) {
  const unit = product.unit === "ml" ? "l" : "kg";
  const price = last ? texts.field(Math.round(unitPrice(last).cents)) : "";
  const perMeasure = Boolean(last);
  return { ...EMPTY, byWeight: true, quantity: "", unit, price, perMeasure };
}

/**
 * The fields to start from for a product: its last size, or what the item asks.
 * @param {{product: object, last?: object}|undefined} choice The product
 *   chosen, none for a new one.
 * @param {object} item The item of the list.
 * @param {object} texts Number formats.
 */
export function draftFor(choice, item, texts) {
  if (!choice) {
    return { ...EMPTY, ...amountFields(item.quantity, item.unit, texts) };
  }
  const { product, last } = choice;
  if (product.byWeight) {
    return weighedDraft(product, last, texts);
  }
  const size = last ?? product;
  return { ...EMPTY, ...amountFields(size.quantity, size.unit, texts) };
}

/**
 * The fields of a price already noted, to correct it (REF-15).
 * @param {object} record The price.
 * @param {object} product Its product.
 * @param {object} texts Number and amount formats.
 */
export function draftOfRecord(record, product, texts) {
  return {
    ...EMPTY,
    ...amountFields(record.quantity, record.unit, texts),
    byWeight: product.byWeight,
    price: texts.field(record.cents),
    discount: record.discountCents ? texts.field(record.discountCents) : "",
  };
}
