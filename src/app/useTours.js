import { useEffect } from "react";

import { BACKUP_TOUR } from "../features/backup/backupTour.js";
import { HOME_TOUR } from "../features/homePage/homeTour.js";
import { INGREDIENTS_TOUR } from "../features/ingredients/ingredientsTour.js";
import { JOURNAL_TOUR } from "../features/journal/journalTour.js";
import { MENUS_TOUR } from "../features/menus/menusTour.js";
import { RECIPES_TOUR } from "../features/recipes/recipesTour.js";
import { LISTS_TOUR } from "../features/shopping/listsTour.js";
import { SHOPPING_TOUR } from "../features/shopping/shoppingTour.js";
import { useScreenTour } from "../features/tours/useScreenTour.js";
import { useTourOffer } from "../features/tours/useTourOffer.js";

// The message that says where the tours are: once for the whole application
// (ALG-02), remembered like a tour.
const HELP_HINT = { id: "help-hint", version: 1 };

// A tour belongs to one screen: leaving it ends the tour.
function useTourOnScreen({ repository, hint }, tour, here) {
  const run = useScreenTour(repository, tour, hint);
  const left = run.open && !here;
  const quit = run.cardProps.onQuit;
  useEffect(() => {
    if (left) {
      quit();
    }
  }, [left, quit]);
  return run;
}

// The backup, on its screen of the household (P13).
const onBackup = ({ page, household }) =>
  page === "household" && household?.section === "backup";

// The list of the recipes, and none of its other screens.
const onRecipeList = ({ recipes }) =>
  Boolean(recipes) &&
  !recipes.recipeId &&
  !recipes.creating &&
  !recipes.assisting &&
  !recipes.backingUp;

// A week of menus, and none of its other screens.
const onWeek = ({ menus }) =>
  Boolean(menus) &&
  !menus.times &&
  menus.slot === null &&
  !menus.date &&
  !menus.list;

// A shopping list, and none of its other screens.
const onShoppingList = (route) =>
  route.page === "shopping" &&
  Boolean(route.listId) &&
  !route.inStore &&
  !route.adding &&
  !route.drive &&
  !route.receive &&
  !route.prices;

// The shopping lists, before one is opened, and none of their other screens.
const onShoppingLists = (route) =>
  route.page === "shopping" &&
  !route.listId &&
  !route.receive &&
  !route.prices &&
  !route.receiptId;

// The days of the journal, and none of its other screens.
const onJournalDays = ({ journal }) =>
  Boolean(journal) &&
  !journal.creating &&
  !journal.landmarks &&
  !journal.entryId;

/**
 * The guided tours of the screens: the backup, a shopping list, the
 * shopping lists, the home page, the ingredient catalogue, the recipes, the menus and the journal (2.10).
 * @param {object|null} repository The tour repository, or null without storage.
 * @param {{page: string, listId: string|null, inStore: boolean,
 *   drive: boolean, receive: boolean, prices: object|null}} route The screen.
 * @returns {{open: boolean, backup: object, home: object, shopping: object,
 *   lists: object, ingredients: object, recipes: object, menus: object,
 *   journal: object, cardProps: object}} What the
 *   screens and the card need.
 */
export function useTours(repository, route) {
  const hint = useTourOffer(repository, HELP_HINT);
  const on = { repository, hint };
  const backup = useTourOnScreen(on, BACKUP_TOUR, onBackup(route));
  const shopping = useTourOnScreen(on, SHOPPING_TOUR, onShoppingList(route));
  const lists = useTourOnScreen(on, LISTS_TOUR, onShoppingLists(route));
  const home = useTourOnScreen(on, HOME_TOUR, route.page === "home");
  const ingredients = useTourOnScreen(
    on,
    INGREDIENTS_TOUR,
    Boolean(route.ingredients) && !route.ingredients.ingredientId,
  );
  const recipes = useTourOnScreen(on, RECIPES_TOUR, onRecipeList(route));
  const menus = useTourOnScreen(on, MENUS_TOUR, onWeek(route));
  const journal = useTourOnScreen(on, JOURNAL_TOUR, onJournalDays(route));
  const screens = [home, shopping, lists, ingredients, recipes, menus, journal];
  const running = screens.find((run) => run.open) ?? backup;
  return {
    open: backup.open || screens.some((run) => run.open),
    ...{ backup, home, shopping, lists, ingredients, recipes, menus, journal },
    cardProps: running.cardProps,
  };
}
