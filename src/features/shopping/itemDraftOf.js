import { readItemDraft } from "../../domain/shopping/itemDraft.js";
import { toShownQuantity } from "../../domain/shopping/quantity.js";
import { countOf, shopUnitOf } from "./shopUnits.js";
import { storeOf } from "../../domain/shopping/storeFilter.js";

/** The unit of an item counted as in a shop, in the fields (CRS-17). */
export const SHOP_UNIT = "shop";

/**
 * What the fields of an item start from.
 * @param {object} item The item to change.
 * @param {object[]} stores The stores it can be bought in.
 * @param {string} language The language its quantity is written in.
 * @returns {{label: string, quantity: string, unit: string, aisle: string,
 *   storeId: string}}
 */
export function draftOf(item, stores, language) {
  const place = {
    aisle: item.aisle ?? "",
    storeId: storeOf(item, stores)?.id ?? "",
  };
  if (item.quantity === null) {
    return { ...place, label: item.label, quantity: "", unit: "piece" };
  }
  const count = countOf(item);
  if (count !== null) {
    const quantity = String(count);
    return { ...place, label: item.label, quantity, unit: SHOP_UNIT };
  }
  const { value, unit } = toShownQuantity(item.quantity, item.unit);
  const format = new Intl.NumberFormat(language, {
    useGrouping: false,
    maximumFractionDigits: 3,
  });
  const quantity = format.format(value);
  return { ...place, label: item.label, quantity, unit };
}

/**
 * Reads the fields of an item. A number of pieces left as it was keeps the
 * weight it stands for (CRS-17).
 * @param {object} draft The fields.
 * @param {object} item The item before.
 * @param {object} start What the fields started from.
 * @returns {ReturnType<typeof readItemDraft>} What to store, or the field to
 *   correct.
 */
export function readDraft(draft, item, start) {
  const read = readItemDraft(draft, shopUnitOf(item));
  const same =
    draft.unit === SHOP_UNIT &&
    draft.unit === start.unit &&
    draft.quantity === start.quantity;
  return read.ok && same
    ? { ok: true, content: { ...read.content, quantity: item.quantity } }
    : read;
}
