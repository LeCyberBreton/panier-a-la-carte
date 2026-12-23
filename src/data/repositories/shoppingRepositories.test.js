import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildBackup } from "../../domain/backup/backupFormat.js";
import { parseBackup } from "../../domain/backup/parseBackup.js";
import { createDatabase } from "../db/createDatabase.js";
import { SCHEMA_VERSIONS } from "../db/schema.js";
import { randomId } from "../records.js";
import { createBackupRepository } from "./backupRepository.js";
import { createShoppingItemRepository } from "./shoppingItemRepository.js";
import { createShoppingListRepository } from "./shoppingListRepository.js";

let database;
let lists;
let items;
let minute;
// A clock that moves on at every reading, to order the records.
const now = () =>
  new Date(Date.UTC(2026, 0, 1, 0, (minute += 1))).toISOString();
const carrots = { label: "Carrots", quantity: 1200, unit: "g" };

beforeEach(async () => {
  minute = 0;
  database = createDatabase(`pac-test-${randomId()}`);
  await database.open();
  lists = createShoppingListRepository(database, { now });
  items = createShoppingItemRepository(database, { now });
});

afterEach(async () => {
  database.close();
  await Dexie.delete(database.name);
});

describe("shopping lists", () => {
  it("keeps several named lists, oldest first (CRS-09)", async () => {
    const first = await lists.create("Week");
    const second = await lists.create("Party");
    await lists.rename(first.id, "Weekend");
    expect((await lists.all()).map(({ name }) => name)).toEqual([
      "Weekend",
      "Party",
    ]);
    expect(second.state).toBe("open");
  });

  it("hides a removed list but keeps it, and can restore it", async () => {
    const list = await lists.create("Week");
    await lists.remove(list.id);
    expect(await lists.all()).toEqual([]);
    expect(await lists.get(list.id)).toBeNull();
    expect(await database.table("shoppingList").count()).toBe(1);
    await lists.restore(list.id);
    expect(await lists.get(list.id)).toMatchObject({ name: "Week" });
  });

  it("answers null for an unknown list", async () => {
    expect(await lists.get("unknown")).toBeNull();
  });
});

describe("shopping items", () => {
  it("adds an item to buy, changes and removes it", async () => {
    const item = await items.add("list", carrots);
    expect(item).toMatchObject({ status: "todo", purchaseUpdatedAt: null });
    await items.add("other", carrots);
    await items.update(item.id, { ...carrots, quantity: 500 });
    expect(await items.ofList("list")).toMatchObject([{ quantity: 500 }]);
    await items.remove(item.id);
    expect(await items.ofList("list")).toEqual([]);
    await items.restore(item.id);
    expect(await items.ofList("list")).toHaveLength(1);
  });

  it("goes into a backup that can be read back (DAT-10)", async () => {
    const list = await lists.create("Week");
    await items.add(list.id, carrots);
    await items.add(list.id, { label: "Soap", quantity: null, unit: null });
    const tables = await createBackupRepository(database).readAll();
    const text = JSON.stringify(buildBackup(tables, now()));
    expect(parseBackup(text).backup.tables).toEqual(tables);
  });
});

describe("migration to the shopping stores", () => {
  it("keeps the data of the previous version (DAT-05)", async () => {
    const name = `pac-test-${randomId()}`;
    const previous = createDatabase(name, {}, SCHEMA_VERSIONS.slice(0, 3));
    await previous.open();
    await previous.table("settings").put({ id: "settings", language: "en" });
    previous.close();

    const current = createDatabase(name);
    await current.open();
    expect(await current.table("settings").toArray()).toHaveLength(1);
    expect(await current.table("shoppingList").count()).toBe(0);
    current.close();
    await Dexie.delete(name);
  });
});
