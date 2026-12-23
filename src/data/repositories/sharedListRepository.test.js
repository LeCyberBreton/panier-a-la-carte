import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createJournalRepository } from "./journalRepository.js";
import { createPriceRepository } from "./priceRepository.js";
import { createSharedListRepository } from "./sharedListRepository.js";
import { createShoppingItemRepository } from "./shoppingItemRepository.js";
import { createShoppingListRepository } from "./shoppingListRepository.js";
import { createStoreRepository } from "./storeRepository.js";

let database;

beforeEach(async () => {
  database = createDatabase(`pac-test-${randomId()}`);
  await database.open();
});

afterEach(async () => {
  database.close();
  await Dexie.delete(database.name);
});

const price = (storeId) => ({
  cents: 230,
  discountCents: 0,
  quantity: 12,
  unit: "piece",
  storeId,
  brand: "Meadow",
  byWeight: false,
});

describe("a list to share and the journal (JRN-22)", () => {
  it("holds no journal data, whatever the device holds", async () => {
    const list = await createShoppingListRepository(database).create("Week");
    await createJournalRepository(database).add({
      personId: "p1",
      at: "2026-12-01T08:30",
      pain: 7,
      bloating: null,
      gas: null,
      bristol: null,
      note: "private note",
    });
    const shared = await createSharedListRepository(database).read(list.id);
    expect(Object.keys(shared.tables)).not.toContain("journalEntry");
    expect(JSON.stringify(shared)).not.toContain("private note");
  });
});

describe("reading a list to share", () => {
  it("holds the list, its items and what they mention (JSN-31)", async () => {
    const lists = createShoppingListRepository(database);
    const items = createShoppingItemRepository(database);
    const store = await createStoreRepository(database).create("North shop");
    await createStoreRepository(database).create("Unused shop");
    const list = await lists.create("Week");
    const other = await lists.create("Other");
    const eggs = await items.add(list.id, {
      label: "Eggs",
      quantity: null,
      unit: null,
      storeId: store.id,
    });
    const gone = await items.add(list.id, {
      label: "Salt",
      quantity: null,
      unit: null,
    });
    await items.remove(gone.id);
    await items.add(other.id, { label: "Tea", quantity: null, unit: null });
    await createPriceRepository(database).add({
      item: eggs,
      productId: null,
      price: price(store.id),
    });

    const shared = await createSharedListRepository(database).read(list.id);
    const { tables } = shared;
    expect(shared.listId).toBe(list.id);
    expect(tables.shoppingList.map(({ name }) => name)).toEqual(["Week"]);
    expect(tables.shoppingItem.map(({ label }) => label).sort()).toEqual([
      "Eggs",
      "Salt",
    ]);
    expect(
      tables.shoppingItem.find(({ label }) => label === "Salt").deletedAt,
    ).not.toBeNull();
    expect(tables.store.map(({ name }) => name)).toEqual(["North shop"]);
    expect(tables.product.map(({ brand }) => brand)).toEqual(["Meadow"]);
    expect(tables.priceRecord.map(({ cents }) => cents)).toEqual([230]);
    expect(Object.keys(tables)).not.toContain("settings");
  });

  it("finds nothing for an unknown or removed list", async () => {
    const lists = createShoppingListRepository(database);
    const list = await lists.create("Week");
    await lists.remove(list.id);
    const sharing = createSharedListRepository(database);
    expect(await sharing.read(list.id)).toBeNull();
    expect(await sharing.read("missing")).toBeNull();
  });
});
