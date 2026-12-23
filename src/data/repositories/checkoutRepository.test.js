import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";

import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createCheckoutRepository } from "./checkoutRepository.js";

const opened = [];

async function open() {
  const name = `pac-test-${randomId()}`;
  const database = createDatabase(name);
  await database.open();
  opened.push({ database, name });
  return createCheckoutRepository(database);
}

afterEach(async () => {
  for (const { database, name } of opened.splice(0)) {
    database.close();
    await Dexie.delete(name);
  }
});

const content = (listId) => ({
  listId,
  storeId: null,
  date: "2026-12-10",
  itemIds: ["a"],
  expectedCents: 230,
  missing: 0,
  estimated: 0,
  discountCents: 0,
  paidCents: 290,
});

describe("checkout repository", () => {
  it("keeps the checkouts of a list, without a receipt check at first", async () => {
    const checkouts = await open();
    const kept = await checkouts.add(content("week"));
    await checkouts.add(content("other"));
    expect(await checkouts.ofList("week")).toEqual([kept]);
    expect(kept.receipt).toBeNull();
  });

  it("keeps the receipt check, and removes a checkout with its undo", async () => {
    const checkouts = await open();
    const kept = await checkouts.add(content("week"));
    const receipt = { marks: {}, extras: [], checkedAt: "2026-12-10T10:00Z" };
    await checkouts.setReceipt(kept.id, receipt);
    expect((await checkouts.all())[0].receipt).toEqual(receipt);
    await checkouts.remove(kept.id);
    expect(await checkouts.ofList("week")).toEqual([]);
    await checkouts.restore(kept.id);
    expect(await checkouts.ofList("week")).toHaveLength(1);
  });
});
