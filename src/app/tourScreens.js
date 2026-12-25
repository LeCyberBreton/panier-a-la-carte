// The screens the guided tours belong to (2.10), told from the address.

// The backup, on its screen of the household (P13).
export const onBackup = ({ page, household }) =>
  page === "household" && household?.section === "backup";

// The list of the recipes, and none of its other screens.
export const onRecipeList = ({ recipes }) =>
  Boolean(recipes) &&
  !recipes.recipeId &&
  !recipes.creating &&
  !recipes.assisting &&
  !recipes.backingUp;

// A week of menus, and none of its other screens.
export const onWeek = ({ menus }) =>
  Boolean(menus) &&
  !menus.times &&
  menus.slot === null &&
  !menus.date &&
  !menus.list;

// A shopping list, and none of its other screens.
export const onShoppingList = (route) =>
  route.page === "shopping" &&
  Boolean(route.listId) &&
  !route.inStore &&
  !route.adding &&
  !route.drive &&
  !route.receive &&
  !route.prices;

// The shopping lists, before one is opened, and none of their other screens.
export const onShoppingLists = (route) =>
  route.page === "shopping" &&
  !route.listId &&
  !route.receive &&
  !route.prices &&
  !route.receiptId;

// The days of the journal, and none of its other screens.
export const onJournalDays = ({ journal }) =>
  Boolean(journal) &&
  !journal.creating &&
  !journal.landmarks &&
  !journal.entryId;

// The foods to tick, and neither the dishes nor one of them.
export const onFoods = ({ fridge }) => fridge?.step === "foods";

// Receiving a list.
export const onReceiving = (route) => Boolean(route.receive);

// A recipe being cooked.
export const onCooking = ({ recipes }) => Boolean(recipes?.cooking);
