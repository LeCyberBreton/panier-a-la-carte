import { describe, expect, it } from "vitest";

import { compareLines } from "./lines.js";
import { planListMerge } from "./planListMerge.js";

const NONE = { store: [], product: [], priceRecord: [] };
const target = { id: "list", isNew: false };
let clock = Date.parse("2026-01-01T10:00:00.000Z");
let counter = 0;
const now = () => new Date((clock += 60_000)).toISOString();
const newId = () => `new-${(counter += 1)}`;

/** A phone that added milk to the list on its own. */
function phoneWith(quantity) {
  const time = now();
  const milk = {
    ...{ id: newId(), listId: "list", label: "Milk", quantity, unit: "piece" },
    ...{ status: "todo", replacement: null, priceRecordIds: [] },
    ...{ aisle: null, storeId: null, contributions: [], meals: [] },
    ...{ createdAt: time, updatedAt: time },
    ...{ purchaseUpdatedAt: null, deletedAt: null },
  };
  return new Map([[milk.id, milk]]);
}

/** Shows the list of one phone to the other, which takes what is proposed. */
function pass(from, to, { mode, all = false } = {}) {
  const held = [...to.values()];
  const incoming = structuredClone([...from.values()]);
  const lines = compareLines(held, incoming, held);
  const plan = planListMerge({
    lines,
    checked: new Set(
      lines.filter((one) => all || one.checked).map(({ id }) => id),
    ),
    shared: { tables: { shoppingItem: incoming, ...NONE } },
    local: { shoppingItem: held, ...NONE },
    target,
    now: now(),
    choices: mode ? Object.fromEntries(lines.map((l) => [l.id, { mode }])) : {},
    newId,
  });
  for (const item of plan.tables.shoppingItem?.writes ?? []) {
    to.set(item.id, item);
  }
  return lines.map(({ effect }) => effect);
}
const both = (one, two, options) => {
  pass(one, two, options);
  pass(two, one, options);
};
const milkOf = (phone) =>
  [...phone.values()]
    .filter((item) => !item.deletedAt)
    .map(({ status, quantity }) => `${status} ${quantity}`)
    .sort();
const change = (phone, fields, dates = ["updatedAt"]) => {
  const [item] = phone.values();
  const time = now();
  const dated = Object.fromEntries(dates.map((name) => [name, time]));
  phone.set(item.id, { ...item, ...fields, ...dated });
};
const take = (phone) =>
  change(phone, { status: "taken" }, ["purchaseUpdatedAt"]);

describe("the same article added on two phones (FUS-42, FUS-43)", () => {
  it("counts each quantity once, however often the list is passed", () => {
    const [one, two] = [phoneWith(1), phoneWith(1)];
    for (let round = 0; round < 3; round += 1) {
      both(one, two);
      expect([milkOf(one), milkOf(two)]).toEqual([["todo 2"], ["todo 2"]]);
    }
    expect(pass(one, two)).toEqual(["same"]);
  });

  it("then follows the latest change, from either phone", () => {
    const [one, two] = [phoneWith(1), phoneWith(1)];
    both(one, two);
    change(one, { quantity: 5 });
    both(one, two);
    expect(milkOf(two)).toEqual(["todo 5"]);
    change(two, { quantity: 4 });
    both(one, two);
    expect([milkOf(one), milkOf(two)]).toEqual([["todo 4"], ["todo 4"]]);
  });

  it("ticks the item on the other phone too", () => {
    const [one, two] = [phoneWith(1), phoneWith(1)];
    both(one, two);
    take(two);
    pass(two, one);
    expect(milkOf(one)).toEqual(["taken 2"]);
  });

  it("removes it on the other phone only if the line is checked", () => {
    const [one, two] = [phoneWith(1), phoneWith(1)];
    both(one, two);
    change(two, { deletedAt: now() });
    expect(pass(two, one)).toEqual(["deleted"]);
    expect(milkOf(one)).toEqual(["todo 2"]);
    pass(two, one, { all: true });
    expect(milkOf(one)).toEqual([]);
  });

  it("keeps a change made before the list came back", () => {
    const [one, two] = [phoneWith(1), phoneWith(1)];
    pass(one, two);
    change(one, { quantity: 3 });
    pass(two, one);
    expect(milkOf(one)).toEqual(["todo 4"]);
    both(one, two);
    expect([milkOf(one), milkOf(two)]).toEqual([["todo 4"], ["todo 4"]]);
  });

  it("keeps the larger quantity on both when asked to merge", () => {
    const [one, two] = [phoneWith(3), phoneWith(2)];
    both(one, two, { mode: "max" });
    both(one, two, { mode: "max" });
    expect([milkOf(one), milkOf(two)]).toEqual([["todo 3"], ["todo 3"]]);
  });

  it("keeps what is bought apart from what is to buy (FUS-14)", () => {
    const [one, two] = [phoneWith(2), phoneWith(1)];
    take(two);
    for (let round = 0; round < 3; round += 1) {
      both(one, two);
      const lines = ["taken 1", "todo 2"];
      expect([milkOf(one), milkOf(two)]).toEqual([lines, lines]);
    }
  });
});
