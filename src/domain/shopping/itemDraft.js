import { parseQuantity, toBaseQuantity } from "./quantity.js";

/**
 * Reads what the user typed for an item. The quantity is optional (CRS-06).
 * @param {{label: string, quantity: string, unit: string}} draft The fields.
 * @returns {{ok: true, content: {label: string, quantity: number|null,
 *   unit: string|null}} | {ok: false, error: "label"|"quantity"}} What to
 *   store, or the field to correct.
 */
export function readItemDraft({ label, quantity, unit }) {
  const name = label.trim();
  if (!name) {
    return { ok: false, error: "label" };
  }
  if (!quantity.trim()) {
    return { ok: true, content: { label: name, quantity: null, unit: null } };
  }
  const value = parseQuantity(quantity);
  if (value === null) {
    return { ok: false, error: "quantity" };
  }
  return {
    ok: true,
    content: { label: name, ...toBaseQuantity(value, unit) },
  };
}
