import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildBackup } from "../../domain/backup/backupFormat.js";
import { parseBackup } from "../../domain/backup/parseBackup.js";
import { AISLES } from "../../domain/shopping/aisles.js";
import { createDatabase } from "../db/createDatabase.js";
import { SCHEMA_VERSIONS } from "../db/schema.js";
import { randomId } from "../records.js";
import { createAisleMemoryRepository } from "./aisleMemoryRepository.js";
import { createBackupRepository } from "./backupRepository.js";
import { createStoreRepository } from "./storeRepository.js";

let database;
let stores;
let aisles;
let minute;
const now = () =>
  new Date(Date.UTC(2026, 0, 1, 0, (minute += 1))).toISOString();
const old = {
  id: "item",
  listId: "list",
  label: "Milk",
  quantity: null,
  unit: null,
  status: "todo",
  purchaseUpdatedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  deletedAt: null,
};

beforeEach(async () => {
  minute = 0;
  database = createDatabase(`pac-test-${randomId()}`);
  await database.open();
  stores = createStoreRepository(database, { now });
  aisles = createAisleMemoryRepository(database, { now });
});

afterEach(async () => {
  database.close();
  await Dexie.delete(database.name);
});

describe("stores", () => {
  it("keeps an aisle order for each store (CRS-20, CRS-21)", async () => {
    const first = await stores.create("Store A");
    await stores.create("Store B");
    await stores.moveAisle(first.id, "bakery", -1);
    const [a, b] = await stores.all();
    expect(a.aisleOrder[0]).toBe("bakery");
    expect(b.aisleOrder).toEqual(AISLES);
  });

  it("renames, removes and restores a store", async () => {
    const store = await stores.create("Store A");
    await stores.rename(store.id, "Store Z");
    await stores.remove(store.id);
    expect(await stores.all()).toEqual([]);
    await stores.restore(store.id);
    expect(await stores.all()).toMatchObject([{ name: "Store Z" }]);
  });
});

describe("aisle memory", () => {
  it("remembers a correction for each store (CRS-22)", async () => {
    expect(await aisles.find("a", "Milk")).toBeNull();
    await aisles.remember("a", "Milk", "chilled");
    await aisles.remember("b", "Milk", "drinks");
    expect(await aisles.find("a", " milk ")).toBe("chilled");
    expect(await aisles.find("b", "MILK")).toBe("drinks");
    // Unknown in that store: the last choice made anywhere.
    expect(await aisles.find(null, "Milk")).toBe("drinks");
    await aisles.remember("a", "Milk", "sweet");
    expect(await aisles.find("a", "Milk")).toBe("sweet");
    expect(await database.table("aisleMemory").count()).toBe(2);
  });

  it("goes into a backup with the stores (DAT-10)", async () => {
    await stores.create("Store A");
    await aisles.remember(null, "Milk", "chilled");
    const tables = await createBackupRepository(database).readAll();
    const text = JSON.stringify(buildBackup(tables, now()));
    expect(parseBackup(text).backup.tables).toEqual(tables);
  });
});

describe("items from before the stores", () => {
  it("get an empty place when the database is upgraded (DAT-05)", async () => {
    const name = `pac-test-${randomId()}`;
    const previous = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 4));
    await previous.open();
    await previous.table("shoppingItem").put(old);
    previous.close();

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("shoppingItem").get("item")).toEqual({
      ...old,
      aisle: null,
      storeId: null,
      replacement: null,
      priceRecordIds: [],
      contributions: [],
    });
    current.close();
    await Dexie.delete(name);
  });

  it("are still read from a backup made then (DAT-10)", () => {
    const text = JSON.stringify(
      buildBackup({ shoppingItem: [old] }, old.updatedAt),
    );
    expect(parseBackup(text).backup.tables.shoppingItem).toEqual([
      {
        ...old,
        aisle: null,
        storeId: null,
        replacement: null,
        priceRecordIds: [],
        contributions: [],
        ingredientId: null,
        meals: [],
        fromWeek: false,
        weekQuantity: null,
      },
    ]);
  });
});
