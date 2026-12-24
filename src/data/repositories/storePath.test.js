import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AISLES } from "../../domain/shopping/aisles.js";
import { createDatabase } from "../db/createDatabase.js";
import { SCHEMA_VERSIONS } from "../db/schema.js";
import { randomId } from "../records.js";
import { createStoreRepository } from "./storeRepository.js";

let database;
let stores;
let store;
let minute;
const now = () =>
  new Date(Date.UTC(2026, 0, 1, 0, (minute += 1))).toISOString();

beforeEach(async () => {
  minute = 0;
  database = createDatabase(`pac-test-${randomId()}`);
  await database.open();
  stores = createStoreRepository(database, { now });
  store = await stores.create("Store A");
});

afterEach(async () => {
  database.close();
  await Dexie.delete(database.name);
});

const read = async () => (await stores.all())[0];
// A trip through these aisles, one item in each.
async function walk(...aisles) {
  const items = aisles.map((aisle) => ({ id: aisle, aisle }));
  for (const { id } of items) {
    await stores.noteTick(store.id, id);
  }
  return stores.learnTrip(store.id, items);
}

describe("the path in a store (CRS-26)", () => {
  it("is learned from a trip, without counting as an edit", async () => {
    expect((await walk("bakery", "vegetables")).news).toBe(true);
    const learned = await read();
    expect(learned).toMatchObject({ orderBy: "path" });
    expect(learned.aisleOrder.slice(0, 2)).toEqual(["bakery", "vegetables"]);
    expect(learned.updatedAt).toBe(store.updatedAt);
    expect(await database.table("tick").count()).toBe(0);
  });

  it("says nothing when the order stays the same", async () => {
    expect((await walk("vegetables", "bakery")).news).toBe(false);
    expect(await read()).toEqual(store);
  });

  it("ignores items put back, and ticks of another store", async () => {
    const other = await stores.create("Store B");
    await stores.noteTick(other.id, "x");
    await stores.noteTick(store.id, "bakery");
    await stores.noteTick(store.id, "vegetables");
    const taken = [{ id: "vegetables", aisle: "vegetables" }];
    expect((await stores.learnTrip(store.id, taken)).news).toBe(false);
    expect(await database.table("tick").toArray()).toMatchObject([{ id: "x" }]);
  });

  it("is unlearned with the end of the trip", async () => {
    const { undo } = await walk("bakery", "vegetables");
    await undo();
    expect(await read()).toEqual(store);
    expect(await database.table("tick").count()).toBe(2);
    expect((await database.table("storePath").get(store.id)).trips).toEqual([]);
  });

  it("keeps the last eight trips, without their times", async () => {
    for (let trip = 0; trip < 10; trip += 1) {
      await walk("bakery", "vegetables");
    }
    const { trips } = await database.table("storePath").get(store.id);
    expect(trips).toHaveLength(8);
    expect(trips[0]).toEqual({ bakery: 0, vegetables: 1 });
  });
});

describe("an order set by hand (CRS-27, CRS-28)", () => {
  beforeEach(() => stores.moveAisle(store.id, "drinks", -1));

  it("stays, and is asked about once, after two trips that agree", async () => {
    const byHand = (await read()).aisleOrder;
    expect((await walk("bakery", "vegetables")).news).toBe(false);
    expect((await walk("bakery", "vegetables")).news).toBe(true);
    expect((await walk("bakery", "vegetables")).news).toBe(false);
    expect(await read()).toMatchObject({ aisleOrder: byHand, orderBy: null });
  });

  it("follows the path after a yes, from the trips already made", async () => {
    await walk("bakery", "vegetables");
    await stores.setOrderBy(store.id, "path");
    expect((await read()).aisleOrder[0]).toBe("bakery");
  });

  it("is never asked about after a no", async () => {
    await stores.setOrderBy(store.id, "hand");
    await walk("bakery", "vegetables");
    expect((await walk("bakery", "vegetables")).news).toBe(false);
  });

  it("takes over again when an aisle is moved", async () => {
    await stores.setOrderBy(store.id, "path");
    await stores.moveAisle(store.id, "sweet", -1);
    expect((await read()).orderBy).toBe("hand");
  });
});

it("opens the stores of the version before (DAT-05)", async () => {
  const name = `pac-test-${randomId()}`;
  const previous = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 17));
  await previous.open();
  const old = { id: "a", name: "Store A", aisleOrder: AISLES };
  await previous.table("store").put(old);
  previous.close();
  const current = createDatabase(name);
  await current.open();
  expect(await current.table("store").get("a")).toEqual({
    ...old,
    orderBy: null,
  });
  current.close();
  await Dexie.delete(name);
});
