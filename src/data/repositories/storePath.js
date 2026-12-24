import {
  KEPT_TRIPS,
  learnOrder,
  orderSource,
  readTrip,
  sameOrder,
} from "../../domain/shopping/storePath.js";
import { changeRecord } from "../records.js";

const TABLES = ["store", "tick", "storePath"];

const orderOf = (store) => ({
  aisleOrder: store.aisleOrder,
  orderBy: store.orderBy ?? null,
});

// What the trips change in a store: its order, a question when the user has
// set it (asked once), or nothing.
function decide(store, { trips, asked }) {
  const byHand = orderSource(store) === "hand";
  if (byHand && (store.orderBy === "hand" || asked)) {
    return null;
  }
  const aisleOrder = learnOrder(store.aisleOrder, trips, byHand ? 2 : 1);
  if (sameOrder(aisleOrder, store.aisleOrder)) {
    return null;
  }
  return byHand ? { ask: true } : { aisleOrder };
}

// An order learned here is no edit of the user: the date of the store stays, so
// that it never replaces the order of another phone (JSN-21).
async function apply(stores, store, path) {
  const found = decide(store, path);
  if (found?.aisleOrder) {
    await stores.put({ ...store, ...found, orderBy: "path" });
  }
  return found;
}

// The trip told by the ticks of the items that were taken in the end.
function tripOf(items, noted) {
  const at = new Map(noted.map((tick) => [tick.id, tick.at]));
  const taken = items.filter(({ id }) => at.has(id));
  return readTrip(taken.map(({ id, aisle }) => ({ aisle, at: at.get(id) })));
}

// Learns from a trip that ends; gives what is needed to unlearn it.
async function learn([stores, ticks, paths], id, items) {
  const store = await stores.get(id);
  const path = (await paths.get(id)) ?? { id, trips: [], asked: false };
  const noted = await ticks.filter(({ storeId }) => storeId === id).toArray();
  await ticks.bulkDelete(noted.map((tick) => tick.id));
  const trip = tripOf(items, noted);
  if (!trip) {
    return { store, path, noted, found: null };
  }
  const trips = [...path.trips, trip].slice(-KEPT_TRIPS);
  const found = await apply(stores, store, { ...path, trips });
  await paths.put({ id, trips, asked: path.asked || Boolean(found?.ask) });
  return { store, path, noted, found };
}

async function unlearn([stores, ticks, paths], { store, path, noted, found }) {
  await ticks.bulkPut(noted);
  await paths.put(path);
  if (found?.aisleOrder) {
    const current = await stores.get(store.id);
    await stores.put({ ...current, ...orderOf(store) });
  }
}

/**
 * Learns the aisle order of the stores from the order the items are ticked in
 * (CRS-26 to CRS-28). The ticks and the trips never leave the device.
 * @param {import("dexie").Dexie} database An open database.
 * @param {() => string} now Clock.
 */
export function createStorePath(database, now) {
  const tables = TABLES.map((name) => database.table(name));
  const [stores, ticks, paths] = tables;
  const write = (work) => database.transaction("rw", TABLES, work);

  return {
    /** Notes when an item was taken, for as long as the trip lasts. */
    noteTick: (storeId, itemId) =>
      ticks.put({ id: itemId, storeId, at: now() }),

    /**
     * Learns from a trip that ends, and forgets its ticks.
     * @param {string} id The store.
     * @param {{id: string, aisle: string|null}[]} items The items taken.
     * @returns {Promise<{news: boolean, undo: () => Promise<void>}>} Whether
     *   there is something to say about the order, and how to unlearn the trip.
     */
    async learnTrip(id, items) {
      const learned = await write(() => learn(tables, id, items));
      const undo = () => write(() => unlearn(tables, learned));
      return { news: Boolean(learned.found), undo };
    },

    /** The user chooses who sets the order: the path, or themselves. */
    setOrderBy: (id, orderBy) =>
      write(async () => {
        const store = await stores.get(id);
        const trips = (await paths.get(id))?.trips ?? [];
        const aisleOrder =
          orderBy === "path"
            ? learnOrder(store.aisleOrder, trips)
            : store.aisleOrder;
        await stores.put(changeRecord(store, { aisleOrder, orderBy }, now));
      }),
  };
}
