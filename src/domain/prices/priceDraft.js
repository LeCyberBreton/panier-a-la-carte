import { parseQuantity, toBaseQuantity } from "../shopping/quantity.js";
import { unitPrice } from "./unitPrice.js";

const AMOUNT = /^\d+([.,]\d{0,2})?$/;

/**
 * Reads a typed amount in euros, with a comma or a point.
 * @param {string} text What the user typed.
 * @returns {number|null} Whole cents (DAT-02), or null.
 */
export function parseCents(text) {
  const trimmed = text.trim();
  return AMOUNT.test(trimmed)
    ? Math.round(Number(trimmed.replace(",", ".")) * 100)
    : null;
}

/**
 * Reads the price fields.
 * @param {{price: string, quantity: string, unit: string, discount: string,
 *   perMeasure: boolean, byWeight?: boolean}} draft The fields. With `perMeasure`, the price is
 *   for one kilo or litre of the quantity bought (S41).
 * @returns {{ok: true, content: {cents: number, discountCents: number,
 *   quantity: number, unit: string}} |
 *   {ok: false, error: "price"|"quantity"|"weight"|"discount"}}
 */
export function readPriceDraft(draft) {
  const typed = parseCents(draft.price);
  if (!typed) {
    return { ok: false, error: "price" };
  }
  const value = parseQuantity(draft.quantity);
  if (value === null) {
    return { ok: false, error: "quantity" };
  }
  const amount = toBaseQuantity(value, draft.unit);
  // What one cent per base unit makes per measure: 1000 per kilo or litre.
  const size = unitPrice({ ...amount, cents: amount.quantity }).cents;
  const cents = draft.perMeasure
    ? Math.round((typed * amount.quantity) / size)
    : typed;
  // Something sold at its weight is measured in grams or millilitres.
  if (draft.byWeight && !["g", "ml"].includes(amount.unit)) {
    return { ok: false, error: "weight" };
  }
  const discountCents = draft.discount.trim() ? parseCents(draft.discount) : 0;
  if (discountCents === null || discountCents > cents) {
    return { ok: false, error: "discount" };
  }
  return { ok: true, content: { cents, discountCents, ...amount } };
}
