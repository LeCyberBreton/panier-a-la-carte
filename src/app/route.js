/**
 * Reads the screen to show from the address (ARC-04). Anything unknown leads
 * to the shopping lists.
 * @param {string} hash The anchor, for example "#/shopping/abc/store/xyz" or
 *   "#/prices/all/abc".
 * @returns {{page: "shopping"|"household"|"recipes"|"menus"|"journal",
 *   listId: string|null,
 *   inStore: boolean, adding: boolean, drive: boolean, receive: boolean, storeId: string|null,
 *   receiptId: string|null, prices: {storeId: string|null,
 *   productId: string|null}|null, ingredients: {ingredientId: string|null}|null,
 *   trial: {ingredientId: string|null}|null, recipes: {creating: boolean,
 *   assisting: boolean, backingUp: boolean, recipeId: string|null, editing: boolean}|null,
 *   household: {personId: string|null, section: string|null}|null,
 *   menus: {times: boolean, monday: string|null, slot: number|null,
 *   pick: string|null, date: string|null, list: boolean}|null,
 *   journal: {creating: boolean, landmarks: boolean,
 *     entryId: string|null}|null}}
 *   The screen, whether the list is added to or used in a store, and in which one. The
 *   prices and the ingredient catalogue are parts of the shopping page.
 */
export function parseRoute(hash) {
  const [page, id, mode, store] = hash.replace(/^#\/?/, "").split("/");
  const listId = (page === "shopping" && id) || null;
  const inStore = Boolean(listId) && mode === "store";
  const adding = Boolean(listId) && mode === "add";
  const receiptId = (listId && mode === "receipt" && store) || null;
  const drive = Boolean(listId) && mode === "drive";
  return {
    // Receiving a list is a part of shopping.
    page: PAGES.includes(page) ? page : "shopping",
    listId,
    inStore,
    adding,
    drive,
    receive: page === "receive",
    storeId: ((inStore || adding) && store) || null,
    receiptId,
    prices: page === "prices" ? pricesRoute(id, mode) : null,
    ingredients: page === "ingredients" ? { ingredientId: id || null } : null,
    trial: page === "trial" ? { ingredientId: id || null } : null,
    recipes: page === "recipes" ? recipesRoute(id, mode) : null,
    household: page === "household" ? householdRoute(id) : null,
    menus: page === "menus" ? menusRoute(id, mode, store) : null,
    journal: page === "journal" ? journalRoute(id) : null,
  };
}

/** The screens of the household beside its people (P13). */
export const HOUSEHOLD_SECTIONS = [
  "settings",
  "stores",
  "backup",
  "about",
  "legal",
  "privacy",
];

// A person, one of the sections, or the household itself.
const householdRoute = (id) => {
  const section = HOUSEHOLD_SECTIONS.includes(id) ? id : null;
  return { personId: (!section && id) || null, section };
};

// The journal: a new entry, one entry, or the landmarks (2.11).
const journalRoute = (id) => ({
  creating: id === "new",
  landmarks: id === "landmarks",
  entryId: id && !["new", "landmarks"].includes(id) ? id : null,
});

// The pages of the navigation bar; the others belong to shopping.
const PAGES = ["household", "recipes", "menus", "journal"];

// A week by its Monday, one of its 28 slots, one of its dates, its shopping
// list, or the time limits of each day. A slot may come with a recipe to
// choose for it, from the sheet of that recipe.
const menusRoute = (id, mode, pick) => ({
  times: id === "times",
  monday: id && id !== "times" ? id : null,
  slot: id && id !== "times" && /^\d+$/.test(mode ?? "") ? Number(mode) : null,
  pick: id && /^\d+$/.test(mode ?? "") && pick ? pick : null,
  date: /^\d{4}-\d{2}-\d{2}$/.test(mode ?? "") ? mode : null,
  list: Boolean(id) && id !== "times" && mode === "list",
});

// A new recipe, one recipe, or its form. "import" named a screen now
// gone: its address finds no recipe.
const SPECIAL = ["new", "assistant", "backup"];
const recipesRoute = (id, mode) => {
  const recipeId = id && !SPECIAL.includes(id) ? id : null;
  return {
    creating: id === "new",
    assisting: id === "assistant",
    backingUp: id === "backup",
    recipeId,
    editing: Boolean(recipeId) && mode === "edit",
  };
};

// Which store is looked at, "all" for all of them, and which product.
const pricesRoute = (store, product) => ({
  storeId: store && store !== "all" ? store : null,
  productId: product || null,
});
