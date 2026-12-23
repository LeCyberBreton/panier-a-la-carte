import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildBackup } from "../../domain/backup/backupFormat.js";
import { parseBackup } from "../../domain/backup/parseBackup.js";
import { createDatabase } from "../db/createDatabase.js";
import { SCHEMA_VERSIONS } from "../db/schema.js";
import { randomId } from "../records.js";
import { createBackupRepository } from "./backupRepository.js";
import { createPriceRepository } from "./priceRepository.js";
import { createShoppingItemRepository } from "./shoppingItemRepository.js";

const now = () => "2026-03-01T10:00:00.000Z";
const price = {
  cents: 220,
  discountCents: 0,
  quantity: 12,
  unit: "piece",
  storeId: null,
};

let name;
let database;
let prices;
let items;
let item;

beforeEach(async () => {
  name = `pac-test-${randomId()}`;
  database = createDatabase(name);
  await database.open();
  prices = createPriceRepository(database, { now });
  items = createShoppingItemRepository(database, { now });
  item = await items.add("list", {
    label: "Eggs",
    quantity: null,
    unit: null,
  });
});

afterEach(async () => {
  database.close();
  await Dexie.delete(name);
});

const addNew = () =>
  prices.add({
    item,
    productId: null,
    price: { ...price, brand: "Brand A", byWeight: false },
  });

describe("prices", () => {
  it("creates a product with its first price, linked to the item", async () => {
    const record = await addNew();
    const [product] = await prices.products();
    expect(product).toMatchObject({
      label: "Eggs",
      brand: "Brand A",
      quantity: 12,
    });
    expect(record).toMatchObject({ productId: product.id, origin: "shelf" });
    expect((await items.ofList("list"))[0].priceRecordIds).toEqual([record.id]);
  });

  it("notes a price read on a receipt, apart from the item (C6)", async () => {
    const shelf = await addNew();
    const read = await prices.noteFromReceipt({
      productId: shelf.productId,
      storeId: null,
      cents: 260,
      quantity: 12,
      unit: "piece",
    });
    expect(read).toMatchObject({ origin: "receipt", cents: 260 });
    expect(await prices.records()).toHaveLength(2);
    expect((await items.ofList("list"))[0].priceRecordIds).toEqual([shelf.id]);
  });

  it("follows a new package size", async () => {
    const first = await addNew();
    await prices.add({
      item,
      productId: first.productId,
      price: { ...price, quantity: 10 },
    });
    expect((await prices.products())[0].quantity).toBe(10);
    expect(await prices.records()).toHaveLength(2);
  });

  it("corrects and removes a price (REF-15)", async () => {
    const record = await addNew();
    await prices.update(record.id, { ...price, cents: 240 });
    expect((await prices.records())[0].cents).toBe(240);
    await prices.remove(record.id);
    expect(await prices.records()).toEqual([]);
  });

  it("goes into a backup that can be read back (DAT-10)", async () => {
    await addNew();
    const tables = await createBackupRepository(database).readAll();
    const parsed = parseBackup(JSON.stringify(buildBackup(tables, now())));
    expect(parsed.backup.tables).toEqual(tables);
  });
});

describe("migration to the prices", () => {
  it("gives former items an empty list of prices (DAT-05)", async () => {
    const other = `pac-test-${randomId()}`;
    const previous = createDatabase(other, {}, SCHEMA_VERSIONS.slice(0, 6));
    await previous.open();
    await previous.table("shoppingItem").put({ id: "old" });
    previous.close();

    const current = createDatabase(other);
    await current.open();
    expect(await current.table("shoppingItem").get("old")).toMatchObject({
      priceRecordIds: [],
    });
    current.close();
    await Dexie.delete(other);
  });
});
