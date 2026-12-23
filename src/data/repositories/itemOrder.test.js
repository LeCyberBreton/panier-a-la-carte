import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createReceptionRepository } from "./receptionRepository.js";
import { createShoppingItemRepository } from "./shoppingItemRepository.js";
import { createShoppingListRepository } from "./shoppingListRepository.js";

const LABELS = "abcdefghijkl".split("");
const contents = LABELS.map((label) => ({
  label,
  quantity: null,
  unit: null,
  aisle: null,
  storeId: null,
}));

let database;
let items;
let list;

beforeEach(async () => {
  // A phone fast enough to make every item in the same millisecond.
  vi.useFakeTimers({ toFake: ["Date"], now: Date.parse("2036-02-01") });
  database = createDatabase(`pac-test-${randomId()}`);
  await database.open();
  items = createShoppingItemRepository(database);
  list = await createShoppingListRepository(database).create("Week");
});

afterEach(async () => {
  vi.useRealTimers();
  database.close();
  await Dexie.delete(database.name);
});

const labels = async (id) =>
  (await items.ofList(id)).map((item) => item.label).join("");

describe("the order of items made in the same millisecond", () => {
  it("is the one they were added in, as for the list of a week (MEN-30)", async () => {
    for (const content of contents) {
      await items.add(list.id, content);
    }
    expect(await labels(list.id)).toBe(LABELS.join(""));
  });

  it("is the one of the order, for what a drive did not deliver (CRS-43)", async () => {
    const reception = createReceptionRepository(database);
    const made = await reception.finish(list.id, "Missing", contents);
    expect(await labels(made.id)).toBe(LABELS.join(""));
  });
});
