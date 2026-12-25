import { describe, expect, it } from "vitest";

import { parseRoute, tabOf } from "./route.js";

const screen = (page, listId = null, inStore = false, storeId = null) => ({
  page,
  listId,
  inStore,
  adding: false,
  ready: false,
  drive: false,
  receive: false,
  storeId,
  receiptId: null,
  prices: null,
  ingredients: null,
  trial: null,
  recipes: null,
  household: null,
  menus: null,
  journal: null,
  fridge: null,
});

describe("parseRoute", () => {
  it("reads the journal, a new entry and an entry (2.9)", () => {
    const journal = (hash) => parseRoute(hash).journal;
    expect(parseRoute("#/journal").page).toBe("journal");
    const route = (creating, landmarks, entryId) => ({
      creating,
      landmarks,
      entryId,
    });
    expect(journal("#/journal")).toEqual(route(false, false, null));
    expect(journal("#/journal/new")).toEqual(route(true, false, null));
    expect(journal("#/journal/landmarks")).toEqual(route(false, true, null));
    expect(journal("#/journal/abc")).toEqual(route(false, false, "abc"));
    expect(journal("#/shopping")).toBeNull();
  });

  it("reads the recipes, their sheets and their forms", () => {
    const recipes = (hash) => parseRoute(hash).recipes;
    expect(parseRoute("#/recipes").page).toBe("recipes");
    expect(recipes("#/recipes")).toEqual({
      creating: false,
      assisting: false,
      backingUp: false,
      recipeId: null,
      editing: false,
      cooking: false,
      amount: null,
    });
    expect(recipes("#/recipes/new")).toMatchObject({
      creating: true,
      recipeId: null,
    });
    // The import screen is gone: its address names no screen.
    expect(recipes("#/recipes/import")).toMatchObject({ recipeId: "import" });
    expect(recipes("#/recipes/backup")).toMatchObject({ backingUp: true });
    expect(recipes("#/recipes/assistant")).toMatchObject({
      assisting: true,
      recipeId: null,
    });
    expect(recipes("#/recipes/r1")).toEqual({
      creating: false,
      assisting: false,
      backingUp: false,
      recipeId: "r1",
      editing: false,
      cooking: false,
      amount: null,
    });
    expect(recipes("#/recipes/r1/cook/6")).toMatchObject({
      recipeId: "r1",
      cooking: true,
      amount: { people: 6, portions: 6, meals: 1 },
      editing: false,
    });
    expect(recipes("#/recipes/r1/cook")).toMatchObject({ amount: null });
    expect(recipes("#/recipes/r1/edit")).toMatchObject({
      recipeId: "r1",
      editing: true,
    });
    expect(recipes("#/household")).toBeNull();
  });

  it("reads the screen that adds items, with or without a store", () => {
    expect(parseRoute("#/shopping/l1/add")).toEqual({
      ...screen("shopping", "l1"),
      adding: true,
    });
    expect(parseRoute("#/shopping/l1/add/s1").storeId).toBe("s1");
  });

  it("reads a list just made from the menus", () => {
    expect(parseRoute("#/shopping/l1/ready")).toEqual({
      ...screen("shopping", "l1"),
      ready: true,
    });
  });

  it("reads the screens of the application", () => {
    expect(parseRoute("#/household")).toEqual({
      ...screen("household"),
      household: { personId: null, section: null },
    });
    expect(parseRoute("#/household/p1").household).toEqual({
      personId: "p1",
      section: null,
    });
    expect(parseRoute("#/household/backup").household).toEqual({
      personId: null,
      section: "backup",
    });
    expect(parseRoute("#/menus").menus).toEqual({
      times: false,
      monday: null,
      slot: null,
      pick: null,
      date: null,
      list: false,
    });
    expect(parseRoute("#/menus/2026-12-07/5").menus).toEqual({
      times: false,
      monday: "2026-12-07",
      slot: 5,
      pick: null,
      date: null,
      list: false,
    });
    expect(parseRoute("#/menus/2026-12-07/2026-12-08").menus.date).toBe(
      "2026-12-08",
    );
    expect(parseRoute("#/menus/2026-12-07/5/soup").menus.pick).toBe("soup");
    expect(parseRoute("#/menus/times").menus.times).toBe(true);
    expect(parseRoute("#/menus/2026-12-07/list").menus.list).toBe(true);
    expect(parseRoute("#/shopping/abc")).toEqual(screen("shopping", "abc"));
  });

  it("reads the in-store mode, with or without a store", () => {
    expect(parseRoute("#/shopping/abc/store")).toEqual(
      screen("shopping", "abc", true),
    );
    expect(parseRoute("#/shopping/abc/store/xyz")).toEqual(
      screen("shopping", "abc", true, "xyz"),
    );
  });

  it("reads the receipt check of a checkout", () => {
    expect(parseRoute("#/shopping/abc/receipt/c1").receiptId).toBe("c1");
    expect(parseRoute("#/shopping/abc/receipt").receiptId).toBeNull();
    expect(parseRoute("#/shopping/abc/store/c1").receiptId).toBeNull();
  });

  it("reads the price screens, which belong to shopping", () => {
    const prices = (hash) => parseRoute(hash).prices;
    expect(parseRoute("#/prices").page).toBe("shopping");
    expect(prices("#/prices")).toEqual({ storeId: null, productId: null });
    expect(prices("#/prices/xyz")).toEqual({
      storeId: "xyz",
      productId: null,
    });
    expect(prices("#/prices/all/abc")).toEqual({
      storeId: null,
      productId: "abc",
    });
  });

  it("reads the drive mode of a list", () => {
    expect(parseRoute("#/shopping/abc/drive")).toEqual({
      ...screen("shopping", "abc"),
      drive: true,
    });
    expect(parseRoute("#/shopping/drive").drive).toBe(false);
  });

  it("reads the reception of a list", () => {
    expect(parseRoute("#/receive")).toEqual({
      ...screen("shopping"),
      receive: true,
    });
  });

  it("leads anything else to the home page", () => {
    for (const hash of ["", "#", "#/home", "#/unknown/abc/store"]) {
      expect(parseRoute(hash), hash).toEqual(screen("home"));
    }
  });

  it("reads the ingredient catalogue, which belongs to shopping", () => {
    const route = (ingredientId) => ({
      ...screen("shopping"),
      ingredients: { ingredientId },
    });
    expect(parseRoute("#/ingredients")).toEqual(route(null));
    expect(parseRoute("#/ingredients/carrot")).toEqual(route("carrot"));
  });

  it("reads the portion trial, with an ingredient to start from", () => {
    const route = (ingredientId) => ({
      ...screen("shopping"),
      trial: { ingredientId },
    });
    expect(parseRoute("#/trial")).toEqual(route(null));
    expect(parseRoute("#/trial/carrot")).toEqual(route("carrot"));
  });
});

describe("tabOf", () => {
  it.each([
    ["", "home"],
    ["#/menus/2026-12-07/5", "menus"],
    ["#/shopping/abc/store", "shopping"],
    ["#/recipes/soup", "recipes"],
    ["#/more", "more"],
    ["#/household/legal", "more"],
    ["#/journal/new", "more"],
    ["#/prices/all/abc", "more"],
    ["#/ingredients", "more"],
    ["#/trial", "more"],
    ["#/receive", "shopping"],
  ])("puts %s under %s", (hash, tab) => {
    expect(tabOf(parseRoute(hash))).toBe(tab);
  });

  it("reads the screens to cook with what is left, under the home page", () => {
    const fridge = (step, recipeId = null) => ({ step, recipeId });
    expect(parseRoute("#/fridge").fridge).toEqual(fridge("foods"));
    expect(parseRoute("#/fridge/ideas").fridge).toEqual(fridge("ideas"));
    expect(parseRoute("#/fridge/dish").fridge).toEqual(fridge("foods"));
    expect(parseRoute("#/fridge/dish/abc").fridge).toEqual(
      fridge("dish", "abc"),
    );
    expect(tabOf(parseRoute("#/fridge/ideas"))).toBe("home");
  });
});
