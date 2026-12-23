import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { tickingClock } from "../fixtures.js";
import { randomId } from "../records.js";
import { createReceptionRepository } from "./receptionRepository.js";
import { createShoppingItemRepository } from "./shoppingItemRepository.js";
import { createShoppingListRepository } from "./shoppingListRepository.js";

let database;
let lists;
let items;
let reception;
let list;

beforeEach(async () => {
  database = createDatabase(`pac-test-${randomId()}`);
  await database.open();
  const now = tickingClock();
  lists = createShoppingListRepository(database, { now });
  items = createShoppingItemRepository(database, { now });
  reception = createReceptionRepository(database, { now });
  list = await lists.create("Week");
});

afterEach(async () => {
  database.close();
  await Dexie.delete(database.name);
});

const missing = [
  { label: "Salt", quantity: 500, unit: "g", aisle: "savoury", storeId: null },
];

describe("reception of a drive order", () => {
  it("closes the list and starts one with what is missing (CRS-43)", async () => {
    const created = await reception.finish(list.id, "Missing: Week", missing);
    expect((await lists.all()).map(({ name, state }) => [name, state])).toEqual(
      [
        ["Week", "closed"],
        ["Missing: Week", "open"],
      ],
    );
    const [item] = await items.ofList(created.id);
    expect(item).toMatchObject({
      label: "Salt",
      status: "todo",
      quantity: 500,
    });
  });

  it("creates nothing when nothing is missing", async () => {
    expect(await reception.finish(list.id, "Missing: Week", [])).toBeNull();
    expect(await lists.all()).toHaveLength(1);
  });

  it("undoes it: the list is open again, the new one removed", async () => {
    const created = await reception.finish(list.id, "Missing: Week", missing);
    await reception.undoFinish(list.id, created.id);
    const all = await lists.all();
    expect(all.map(({ name, state }) => [name, state])).toEqual([
      ["Week", "open"],
    ]);
  });
});
