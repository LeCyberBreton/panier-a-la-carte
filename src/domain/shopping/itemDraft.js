import { INPUT_UNIT_NAMES, parseQuantity, toBaseQuantity } from "./quantity.js";
import { weightOfCount } from "./shopCount.js";

/**
 * Reads what the user typed for an item. The quantity is optional (CRS-06).
 * @param {{label: string, quantity: string, unit: string}} draft The fields.
 * @param {{weightG: number}|null} [shop] What the item is counted in, when its
 *   unit is none of the measures (CRS-17).
 * @returns {{ok: true, content: {label: string, quantity: number|null,
 *   unit: string|null}} | {ok: false, error: "label"|"quantity"}} What to
 *   store, or the field to correct.
 */
export function readItemDraft({ label, quantity, unit }, shop = null) {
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
  const amount =
    shop && !INPUT_UNIT_NAMES.includes(unit)
      ? weightOfCount(value, shop)
      : toBaseQuantity(value, unit);
  return { ok: true, content: { label: name, ...amount } };
}
