import { toShownQuantity } from "../../domain/shopping/quantity.js";
import { storeOf } from "../../domain/shopping/storeFilter.js";

/** The fields of an item before anything is typed. */
export const EMPTY = { label: "", quantity: "", unit: "piece" };
/**
 * What the fields of an item start from.
 * @param {object|undefined} item The item to change, or none for a new one.
 * @param {object[]} stores The stores it can be bought in.
 * @param {string} language The language its quantity is written in.
 * @returns {{label: string, quantity: string, unit: string, aisle?: string,
 *   storeId?: string}}
 */
export function draftOf(item, stores, language) {
  if (!item) {
    return EMPTY;
  }
  const place = {
    aisle: item.aisle ?? "",
    storeId: storeOf(item, stores)?.id ?? "",
  };
  if (item.quantity === null) {
    return { ...EMPTY, ...place, label: item.label };
  }
  const { value, unit } = toShownQuantity(item.quantity, item.unit);
  const format = new Intl.NumberFormat(language, {
    useGrouping: false,
    maximumFractionDigits: 3,
  });
  const quantity = format.format(value);
  return { ...place, label: item.label, quantity, unit };
}
