import { RECEIPT_MARKS } from "../prices/receipt.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isCount = (value) => Number.isInteger(value) && value >= 0;
const isDay = (value) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

const isMark = (mark) =>
  typeof mark === "object" &&
  mark !== null &&
  RECEIPT_MARKS.includes(mark.kind) &&
  (mark.times === undefined || (isCount(mark.times) && mark.times >= 1)) &&
  (mark.ticketCents === undefined || isCount(mark.ticketCents));
const isExtra = (extra) => isText(extra?.label) && isCount(extra?.cents);

// The receipt check of a checkout (PRX-20 to PRX-25), or none yet.
const isReceipt = (value) =>
  value === null ||
  (typeof value === "object" &&
    typeof value.marks === "object" &&
    value.marks !== null &&
    Object.values(value.marks).every(isMark) &&
    Array.isArray(value.extras) &&
    value.extras.every(isExtra) &&
    typeof value.checkedAt === "string");

/**
 * What a checkout holds (2.4): the list and store, the day, the items it
 * covers, and the amounts in whole cents (PRX-04).
 */
export const CHECKOUT_RULES = {
  listId: isText,
  storeId: (value) => value === null || isText(value),
  date: isDay,
  itemIds: (value) => Array.isArray(value) && value.every(isText),
  expectedCents: isCount,
  missing: isCount,
  estimated: isCount,
  discountCents: isCount,
  paidCents: isCount,
  receipt: isReceipt,
};

/** A checkout made before the receipt check has none (DAT-10). */
export const CHECKOUT_DEFAULTS = { receipt: null };
