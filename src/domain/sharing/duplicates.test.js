import { describe, expect, it } from "vitest";

import { compareLines } from "./lines.js";
import { planListMerge } from "./planListMerge.js";

const stamp = "2026-01-01T10:00:00.000Z";
const NOW = "2026-03-01T10:00:00.000Z";
const item = (id, extra = {}) => ({
  id,
  createdAt: stamp,
  updatedAt: stamp,
  deletedAt: null,
  listId: "mine",
  label: "Carrots",
  quantity: 200,
  unit: "g",
  status: "todo",
  replacement: null,
  priceRecordIds: [],
  purchaseUpdatedAt: null,
  aisle: null,
  storeId: null,
  contributions: [],
  ...extra,
});
const NONE = { store: [], product: [], priceRecord: [] };
const target = { id: "mine", isNew: false };
let counter = 0;
const newId = () => `new-${(counter += 1)}`;

/** Receives the lines in a list held, and gives the item held afterwards. */
function receive(held, incoming, choice, { checkAll = true } = {}) {
  const lines = compareLines(held, incoming, held);
  const checked = new Set(checkAll ? lines.map(({ id }) => id) : []);
  const choices = choice
    ? Object.fromEntries(lines.map((l) => [l.id, choice]))
    : {};
  const local = { shoppingItem: held, ...NONE };
  const shared = { tables: { shoppingItem: incoming, ...NONE } };
  const plan = planListMerge({
    lines,
    checked,
    shared,
    local,
    target,
    now: NOW,
    choices,
    newId,
  });
  const written = plan.tables.shoppingItem?.writes ?? [];
  const held2 = held.map(
    (one) => written.find(({ id }) => id === one.id) ?? one,
  );
  return {
    lines,
    plan,
    items: [
      ...held2,
      ...written.filter((w) => !held.some(({ id }) => id === w.id)),
    ],
  };
}
const quantityOf = (items) =>
  items.map(({ quantity, unit }) => `${quantity}${unit}`);

describe("duplicates (FUS-10 to FUS-17)", () => {
  const sent = [item("theirs", { label: " CARROTS ", quantity: 300 })];

  it("proposes adding a line of the same article, whatever its case", () => {
    const [line] = compareLines([item("mine1")], sent, [item("mine1")]);
    expect(line).toMatchObject({
      effect: "duplicate",
      checked: true,
      compatible: true,
    });
  });

  it("adds the quantities: 300 g and 200 g make 500 g", () => {
    const { items } = receive([item("mine1")], sent, { mode: "add" });
    expect(quantityOf(items)).toEqual(["500g"]);
  });

  it("keeps the larger quantity when asked to merge", () => {
    const { items } = receive([item("mine1")], sent, { mode: "max" });
    expect(quantityOf(items)).toEqual(["300g"]);
  });

  it("takes the quantity typed", () => {
    const choice = { mode: "set", quantity: 250, unit: "g" };
    const { items } = receive([item("mine1")], sent, choice);
    expect(quantityOf(items)).toEqual(["250g"]);
  });

  it("adds nothing when the same file comes again (FUS-12)", () => {
    const first = receive([item("mine1")], sent, { mode: "add" });
    const again = receive(first.items, sent, { mode: "add" });
    expect(again.lines[0].effect).toBe("merged");
    expect(again.plan.isEmpty).toBe(true);
  });

  it("replaces the old part by a newer version (FUS-13)", () => {
    const first = receive([item("mine1")], sent, { mode: "add" });
    const newer = [
      item("theirs", { label: "Carrots", quantity: 400, updatedAt: NOW }),
    ];
    const again = receive(first.items, newer, { mode: "add" });
    expect(again.lines[0].effect).toBe("updated");
    expect(quantityOf(again.items)).toEqual(["600g"]);
  });

  it("compares a newer version to the quantity held before (FUS-16)", () => {
    const first = receive([item("mine1")], sent, { mode: "max" });
    const newer = [item("theirs", { quantity: 150, updatedAt: NOW })];
    expect(quantityOf(receive(first.items, newer).items)).toEqual(["200g"]);
  });

  it("proposes a newer version again after a typed quantity (FUS-17)", () => {
    const choice = { mode: "set", quantity: 250, unit: "g" };
    const first = receive([item("mine1")], sent, choice);
    const newer = [item("theirs", { quantity: 400, updatedAt: NOW })];
    expect(receive(first.items, newer, { mode: "add" }).lines[0].effect).toBe(
      "duplicate",
    );
  });

  it("keeps two lines when the units differ (FUS-10)", () => {
    const litres = [item("theirs", { quantity: 2, unit: "piece" })];
    const { lines, items } = receive([item("mine1")], litres);
    expect(lines[0]).toMatchObject({ effect: "duplicate", compatible: false });
    expect(quantityOf(items)).toEqual(["200g", "2piece"]);
  });

  it("makes a line to buy when the line held is already taken (FUS-14)", () => {
    const taken = [
      item("mine1", { status: "taken", purchaseUpdatedAt: stamp }),
    ];
    const { items } = receive(taken, sent, { mode: "add" });
    expect(
      items.map(({ status, quantity }) => `${status} ${quantity}`),
    ).toEqual(["taken 200", "todo 300"]);
  });

  it("changes nothing for a line left unchecked", () => {
    const { plan } = receive(
      [item("mine1")],
      sent,
      { mode: "add" },
      { checkAll: false },
    );
    expect(plan.isEmpty).toBe(true);
  });
});
