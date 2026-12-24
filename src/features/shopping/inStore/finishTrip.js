import { contentsAgain } from "../../../domain/shopping/drive.js";
import { localDate } from "../../../domain/menus/dates.js";

const LEFT = ["todo", "inCart"];

// What is left to buy on the list for another store than that of the trip.
async function leftElsewhere(items, listId, split) {
  const trip = new Set(Object.values(split).flatMap((some) => some));
  const ids = new Set([...trip].map(({ id }) => id));
  const all = await items.ofList(listId);
  return all.some(({ id, status }) => LEFT.includes(status) && !ids.has(id));
}

// The list goes on for another store: what is kept stays on it, to buy.
async function goOn({ items }, left, keep, steps) {
  for (const item of left) {
    if (keep) {
      const again = { status: "todo", replacement: null };
      await items.setPurchase(item.id, again);
      steps.push(() => items.setPurchase(item.id, item));
    } else {
      await items.remove(item.id);
      steps.push(() => items.restore(item.id));
    }
  }
  return null;
}

// The list ends: what is kept starts a new one, as after a drive (CRS-43).
async function end({ reception }, { listId, left, keep, name }, steps) {
  const again = keep ? contentsAgain(left) : [];
  const created = await reception.finish(listId, name, again);
  steps.push(() => reception.undoFinish(listId, created?.id ?? null));
  return created;
}

// The order of the ticks teaches the path in the store (CRS-26). Missing one
// trip is no reason to refuse the end of the shopping.
async function learn({ stores }, { storeId, split }, steps) {
  if (!storeId) {
    return false;
  }
  try {
    const { news, undo } = await stores.learnTrip(storeId, split.taken);
    steps.push(undo);
    return news;
  } catch {
    return false;
  }
}

const undoAll = async (steps) => {
  while (steps.length > 0) {
    await steps.at(-1)();
    steps.pop();
  }
};

/**
 * Ends a trip (CRS-52): keeps the amount paid if one is given, closes the list
 * unless it holds items for another store (C7), and keeps or forgets what was
 * not taken. When a step fails, those before it are undone.
 * @param {object} shopping The repositories.
 * @param {{listId: string, storeId: string|null,
 *   split: {toTake: object[], taken: object[], notFound: object[]},
 *   keep: boolean, name: string, checkout: object|null}} trip The list, the
 *   store, the items of the trip, whether what is left is kept, the name of
 *   the list that would hold it, and what was paid.
 * @returns {Promise<{created: object|null, checkout: object|null,
 *   pathNews: boolean, undo: () => Promise<void>}>} The list made of what is
 *   left, the checkout kept, whether the trip says something new about the
 *   aisle order, and how to undo all of it.
 */
export async function finishTrip(shopping, trip) {
  const { listId, storeId, split, keep, name } = trip;
  const { checkouts, items } = shopping;
  const steps = [];
  const left = [...split.toTake, ...split.notFound];
  try {
    const stays = await leftElsewhere(items, listId, split);
    let checkout = null;
    if (trip.checkout) {
      const paid = { ...trip.checkout, listId, storeId, date: localDate() };
      checkout = await checkouts.add(paid);
      steps.push(() => checkouts.remove(checkout.id));
    }
    const created = stays
      ? await goOn(shopping, left, keep, steps)
      : await end(shopping, { listId, left, keep, name }, steps);
    const pathNews = await learn(shopping, trip, steps);
    return { created, checkout, pathNews, undo: () => undoAll(steps) };
  } catch (error) {
    await undoAll(steps);
    throw error;
  }
}
