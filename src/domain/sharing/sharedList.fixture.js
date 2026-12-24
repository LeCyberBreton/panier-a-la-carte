import { buildSharedList } from "./sharedList.js";

const id = (kind, index) =>
  `${kind}0000000-0000-4000-8000-${String(index).padStart(12, "0")}`;
const at = (minutes) =>
  new Date(1798000000000 + minutes * 61_234).toISOString();
const dates = (index) => ({
  createdAt: at(index),
  updatedAt: at(index + 1),
  deletedAt: null,
});

/**
 * A made-up shared list for the tests, each item with its price and product.
 * @param {number} size The number of items.
 * @returns {object} What buildSharedList makes.
 */
export function sampleList(size) {
  const places = Array.from({ length: size }, (_, index) => index);
  const listId = id("a", 0);
  const storeId = id("b", 0);
  const list = { name: "Week", state: "open", weekId: null, atHome: [] };
  const tables = {
    shoppingList: [
      { id: listId, ...dates(0), ...list, mealsFrom: "2026-12-07" },
    ],
    shoppingItem: places.map((index) => ({
      ...{ id: id("c", index), ...dates(index), listId, storeId },
      ...{ label: `Item ${index}`, quantity: 1.5 + index, unit: "g" },
      ...{ status: "taken", replacement: null, aisle: "vegetables" },
      purchaseUpdatedAt: index % 2 ? at(index + 90) : null,
      priceRecordIds: [id("d", index)],
      contributions: [],
      ingredientId: index % 3 ? "carrot" : null,
      meals: index % 2 ? [{ date: "2026-12-08", meal: "dinner" }] : [],
      ...{ fromWeek: false, weekQuantity: null },
    })),
    store: [
      { id: storeId, ...dates(0), name: "Market", aisleOrder: ["bakery"] },
    ],
    product: places.map((index) => ({
      ...{ id: id("e", index), ...dates(index), label: `Item ${index}` },
      ...{ brand: null, quantity: 500, unit: "g", byWeight: false },
    })),
    priceRecord: places.map((index) => ({
      ...{ id: id("d", index), ...dates(index), productId: id("e", index) },
      ...{ storeId, cents: 199 + index, discountCents: 0, quantity: 500 },
      ...{ unit: "g", date: at(index), origin: "shelf" },
    })),
  };
  return buildSharedList({ listId, tables }, at(500));
}
