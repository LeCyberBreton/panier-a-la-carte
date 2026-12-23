import { catalogue } from "../../data/catalogue/catalogue.js";
import { resolveIngredients } from "../../domain/ingredients/resolve.js";
import { ingredientOf, usualAisle } from "../../domain/shopping/itemAisle.js";

// The catalogue of the application, with the ingredients added by the user.
// Older fakes of the tests lack the latter.
async function entriesOf(shopping) {
  const own = (await shopping.ownIngredients?.()) ?? [];
  return resolveIngredients(catalogue, own);
}

// What changes with the name of an item. One made from the week keeps its
// ingredient, by which its update finds it (CRS-10).
async function renamed(shopping, item, content) {
  const same = content.label === item.label;
  if (same && item.ingredientId) {
    return content;
  }
  const entries = await entriesOf(shopping);
  const ingredientId = item.fromWeek
    ? item.ingredientId
    : ingredientOf(entries, content.label);
  // An unsorted item that gets another name may now have an aisle.
  const aisle =
    content.aisle ?? (same ? null : usualAisle(entries, content.label));
  return { ...content, aisle, ingredientId };
}

/**
 * Adding and changing items, with their place in the stores.
 * @param {{items: object, aisles: object, recurring: object,
 *   ownIngredients?: () => Promise<object[]>}} shopping The repositories.
 * @param {string} listId The list.
 */
export function createItemActions(shopping, listId) {
  const { items, aisles, recurring } = shopping;
  return {
    /**
     * A new item goes to the aisle already chosen for its label, else to the
     * aisle where such an item is usually sold (SIM-01). It is linked to the
     * ingredient of the same name.
     */
    async add(content, storeId) {
      const entries = await entriesOf(shopping);
      const aisle =
        (await aisles.find(storeId, content.label)) ??
        usualAisle(entries, content.label);
      const ingredientId = ingredientOf(entries, content.label);
      return items.add(listId, { ...content, storeId, aisle, ingredientId });
    },

    /** Keeps an item as recurring, or stops keeping it (CRS-07). */
    setRecurring: (item, on) =>
      on ? recurring.add(item) : recurring.remove(item.label),

    /**
     * An aisle chosen by the user is remembered for the store (CRS-22). A new
     * store brings the aisle known there.
     */
    async update(item, content) {
      let { aisle } = content;
      if (aisle !== item.aisle) {
        await aisles.remember(content.storeId, content.label, aisle);
      } else if (content.storeId !== item.storeId) {
        const known = await aisles.find(content.storeId, content.label);
        aisle = known ?? aisle;
      }
      const changed = await renamed(shopping, item, { ...content, aisle });
      await items.update(item.id, changed);
    },
  };
}
