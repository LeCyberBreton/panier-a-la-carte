import { describe, expect, it, vi } from "vitest";

import { createItemActions } from "./itemActions.js";

function setup(known = null) {
  const shopping = {
    items: { add: vi.fn(), update: vi.fn() },
    aisles: { find: vi.fn().mockResolvedValue(known), remember: vi.fn() },
  };
  return { shopping, actions: createItemActions(shopping, "list") };
}
const item = { id: "1", label: "Milk", aisle: "chilled", storeId: "a" };

describe("item actions", () => {
  it("adds an item in the aisle already chosen for it", async () => {
    const { shopping, actions } = setup("chilled");
    await actions.add({ label: "Milk" }, "a");
    expect(shopping.aisles.find).toHaveBeenCalledWith("a", "Milk");
    expect(shopping.items.add).toHaveBeenCalledWith("list", {
      label: "Milk",
      storeId: "a",
      aisle: "chilled",
      ingredientId: "cow-milk",
    });
  });

  it("puts an everyday item in its usual aisle (SIM-01)", async () => {
    const { shopping, actions } = setup();
    await actions.add({ label: "Carrots" }, null);
    expect(shopping.items.add).toHaveBeenCalledWith(
      "list",
      expect.objectContaining({ aisle: "vegetables" }),
    );
    await actions.add({ label: "Lamp" }, null);
    expect(shopping.items.add).toHaveBeenLastCalledWith(
      "list",
      expect.objectContaining({ aisle: null }),
    );
  });

  it("puts an ingredient of the catalogue in its aisle (CRS-22)", async () => {
    const { shopping, actions } = setup();
    await actions.add({ label: "poivron" }, null);
    await actions.add({ label: "Courgettes" }, null);
    expect(
      shopping.items.add.mock.calls.map(([, added]) => added.aisle),
    ).toEqual(["vegetables", "vegetables"]);
  });

  it("links an item to the ingredient of its name (JRN-36)", async () => {
    const { shopping, actions } = setup();
    await actions.add({ label: "Poivrons" }, null);
    expect(shopping.items.add).toHaveBeenCalledWith(
      "list",
      expect.objectContaining({ ingredientId: "bell-pepper" }),
    );
  });

  it("links again an item that is renamed", async () => {
    const { shopping, actions } = setup();
    const linked = { ...item, ingredientId: "cow-milk" };
    await actions.update(linked, { ...linked, label: "Lamp" });
    expect(shopping.items.update).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({ ingredientId: null }),
    );
  });

  it("keeps the ingredient of an item made from the week", async () => {
    const { shopping, actions } = setup();
    const planned = { ...item, ingredientId: "cow-milk", fromWeek: true };
    await actions.update(planned, { ...planned, label: "Lamp" });
    expect(shopping.items.update).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({ ingredientId: "cow-milk" }),
    );
  });

  it("finds the aisle of an ingredient added by the user", async () => {
    const { shopping, actions } = setup();
    shopping.ownIngredients = async () => [
      { id: "1", name: "Topinambour", aisle: "vegetables", thresholds: {} },
    ];
    await actions.add({ label: "topinambours" }, null);
    expect(shopping.items.add).toHaveBeenCalledWith(
      "list",
      expect.objectContaining({ aisle: "vegetables" }),
    );
  });

  it("remembers an aisle chosen by the user (CRS-22)", async () => {
    const { shopping, actions } = setup();
    await actions.update(item, { ...item, aisle: "drinks" });
    expect(shopping.aisles.remember).toHaveBeenCalledWith(
      "a",
      "Milk",
      "drinks",
    );
  });

  it("takes the aisle known in another store", async () => {
    const { shopping, actions } = setup("sweet");
    await actions.update(item, { ...item, storeId: "b" });
    expect(shopping.items.update).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({ storeId: "b", aisle: "sweet" }),
    );
    expect(shopping.aisles.remember).not.toHaveBeenCalled();
  });

  it("keeps the aisle when the new store knows none", async () => {
    const { shopping, actions } = setup();
    await actions.update(item, { ...item, storeId: "b" });
    expect(shopping.items.update).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({ aisle: "chilled" }),
    );
  });
});
