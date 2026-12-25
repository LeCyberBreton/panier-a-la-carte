import { itemKey } from "../../../domain/shopping/itemKey.js";
import {
  startQuantity,
  stepQuantity,
} from "../../../domain/shopping/quantity.js";
import { weightOfCount } from "../../../domain/shopping/shopCount.js";
import { createItemActions } from "../itemActions.js";
import { countOf, shopUnitOf } from "../shopUnits.js";

/**
 * The item still to buy that a drawing stands for (L3).
 * @param {object[]} items The items of the list.
 * @param {string} label The name under the drawing.
 * @returns {object|undefined} The last one of this name.
 */
export const listedAs = (items, label) =>
  items.findLast(
    (item) => item.status === "todo" && itemKey(item.label) === itemKey(label),
  );

// One step more of an item: one more piece of what is counted (CRS-17).
function stepOf(listed) {
  const count = countOf(listed);
  if (count !== null) {
    return weightOfCount(count + 1, shopUnitOf(listed));
  }
  const { quantity, unit } = startQuantity(listed);
  return { quantity: stepQuantity(quantity, unit, 1), unit };
}

async function oneMore(items, listed) {
  const more = stepOf(listed);
  await items.update(listed.id, more);
  const before = { quantity: listed.quantity, unit: listed.unit };
  return {
    added: [{ ...listed, ...more }],
    undo: () => items.update(listed.id, before),
  };
}

/**
 * What the screen that adds items does. Each action gives what it added, and
 * how to undo it.
 * @param {object} shopping The repositories.
 * @param {string} listId The list.
 * @param {string|null} storeId The store the items are for, if one is chosen.
 */
export function createAddActions(shopping, listId, storeId) {
  const { items } = shopping;
  const { add } = createItemActions(shopping, listId);
  const takeBack = async (added) => {
    for (const { id } of added) {
      await items.remove(id);
    }
  };

  /** Adds articles, all of them or none (CRS-16). */
  async function addAll(contents) {
    const added = [];
    try {
      for (const content of contents) {
        added.push(await add(content, storeId));
      }
    } catch (error) {
      await takeBack(added);
      throw error;
    }
    return { added, undo: () => takeBack(added) };
  }

  /** One touch of a drawing: the item, then one more of it (SIM-03). */
  async function touch(one) {
    const listed = listedAs(await items.ofList(listId), one.label);
    if (listed) {
      return oneMore(items, listed);
    }
    const content = { label: one.label, ...startQuantity(one) };
    const item = await add(content, one.storeId ?? storeId);
    return { added: [item], undo: () => takeBack([item]) };
  }

  return { addAll, touch };
}
