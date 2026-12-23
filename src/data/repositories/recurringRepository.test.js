import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createRecurringRepository } from "./recurringRepository.js";

let name;
let database;
let recurring;

beforeEach(async () => {
  name = `pac-test-${randomId()}`;
  database = createDatabase(name);
  await database.open();
  recurring = createRecurringRepository(database);
});

afterEach(async () => {
  database.close();
  await Dexie.delete(name);
});

const milk = { label: "Milk", quantity: 1000, unit: "ml", storeId: null };

describe("the recurring items (CRS-07)", () => {
  it("keeps an article once, whatever its case", async () => {
    await recurring.add(milk);
    await recurring.add({ ...milk, label: " MILK " });
    expect(await recurring.all()).toHaveLength(1);
  });

  it("stops keeping an article, and keeps it again later", async () => {
    await recurring.add(milk);
    await recurring.remove("milk");
    expect(await recurring.all()).toEqual([]);
    await recurring.add({ ...milk, quantity: 2000 });
    const [again] = await recurring.all();
    expect(again).toMatchObject({ label: "Milk", quantity: 2000 });
    expect(again.deletedAt).toBeNull();
  });

  it("remembers the quantity and the store of the item", async () => {
    await recurring.add({ ...milk, storeId: "north" });
    expect(await recurring.all()).toEqual([
      expect.objectContaining({ quantity: 1000, unit: "ml", storeId: "north" }),
    ]);
  });
});
