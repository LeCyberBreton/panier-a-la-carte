/**
 * Reads the screen to show from the address (ARC-04). Anything unknown leads
 * to the home page.
 * @param {string} hash The anchor, for example "#/shopping/abc/store/xyz" or
 *   "#/prices/all/abc".
 * @returns {{page: "home"|"shopping"|"household"|"recipes"|"menus"|"journal"|"more"|"fridge",
 *   listId: string|null,
 *   inStore: boolean, adding: boolean, ready: boolean, drive: boolean, receive: boolean, storeId: string|null,
 *   receiptId: string|null, prices: {storeId: string|null,
 *   productId: string|null}|null, ingredients: {ingredientId: string|null}|null,
 *   trial: {ingredientId: string|null}|null, recipes: {creating: boolean,
 *   assisting: boolean, backingUp: boolean, recipeId: string|null, editing: boolean,
 *   cooking: boolean, people: number|null}|null,
 *   household: {personId: string|null, section: string|null}|null,
 *   menus: {times: boolean, monday: string|null, slot: number|null,
 *   pick: string|null, date: string|null, list: boolean}|null,
 *   journal: {creating: boolean, landmarks: boolean,
 *     entryId: string|null}|null,
 *   fridge: {step: "foods"|"ideas"|"dish", recipeId: string|null}|null}}
 *   The screen, whether the list is added to or used in a store, and in which one. The
 *   prices and the ingredient catalogue are parts of the shopping page.
 */
export function parseRoute(hash) {
  const [page, id, mode, store] = hash.replace(/^#\/?/, "").split("/");
  const listId = (page === "shopping" && id) || null;
  const inStore = Boolean(listId) && mode === "store";
  const adding = Boolean(listId) && mode === "add";
  // The list has just been made from the menus.
  const ready = Boolean(listId) && mode === "ready";
  const receiptId = (listId && mode === "receipt" && store) || null;
  const drive = Boolean(listId) && mode === "drive";
  return {
    page: pageOf(page),
    listId,
    inStore,
    adding,
    ready,
    drive,
    receive: page === "receive",
    storeId: ((inStore || adding) && store) || null,
    receiptId,
    prices: page === "prices" ? pricesRoute(id, mode) : null,
    ingredients: page === "ingredients" ? { ingredientId: id || null } : null,
    trial: page === "trial" ? { ingredientId: id || null } : null,
    recipes: page === "recipes" ? recipesRoute(id, mode, store) : null,
    household: page === "household" ? householdRoute(id) : null,
    menus: page === "menus" ? menusRoute(id, mode, store) : null,
    journal: page === "journal" ? journalRoute(id) : null,
    fridge: page === "fridge" ? fridgeRoute(id, mode) : null,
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

// Cooking with what is left (2.8): the foods, the dishes, then one of them.
const fridgeRoute = (id, recipeId) => {
  if (id === "dish" && recipeId) {
    return { step: "dish", recipeId };
  }
  return { step: id === "ideas" ? "ideas" : "foods", recipeId: null };
};

const PAGES = [
  ...["shopping", "household", "recipes", "menus", "journal", "more"],
  "fridge",
];
// Receiving a list, the prices and the foods are parts of shopping.
const IN_SHOPPING = ["receive", "prices", "ingredients", "trial"];
const pageOf = (page) => {
  if (IN_SHOPPING.includes(page)) {
    return "shopping";
  }
  return PAGES.includes(page) ? page : "home";
};

/** The pages of the navigation bar, from left to right. */
export const TABS = ["home", "menus", "shopping", "recipes", "more"];

/**
 * The entry of the navigation bar a screen belongs to: what "More" leads to
 * is under it (P13).
 * @param {ReturnType<typeof parseRoute>} route The screen in the address.
 * @returns {string} One of TABS.
 */
export function tabOf(route) {
  const { page, prices, ingredients, trial } = route;
  if (page === "fridge") {
    return "home";
  }
  if (prices || ingredients || trial || !TABS.includes(page)) {
    return "more";
  }
  return page;
}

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

// A new recipe, one recipe, its form, or its cooking, for how many people. "import" named a screen now
// gone: its address finds no recipe.
const SPECIAL = ["new", "assistant", "backup"];
const recipesRoute = (id, mode, people) => {
  const recipeId = id && !SPECIAL.includes(id) ? id : null;
  return {
    creating: id === "new",
    assisting: id === "assistant",
    backingUp: id === "backup",
    recipeId,
    editing: Boolean(recipeId) && mode === "edit",
    cooking: Boolean(recipeId) && mode === "cook",
    people:
      mode === "cook" && /^\d+$/.test(people ?? "") ? Number(people) : null,
  };
};

// Which store is looked at, "all" for all of them, and which product.
const pricesRoute = (store, product) => ({
  storeId: store && store !== "all" ? store : null,
  productId: product || null,
});
