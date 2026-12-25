import { useEffect } from "react";

import { BACKUP_TOUR } from "../features/backup/backupTour.js";
import { FRIDGE_TOUR } from "../features/fridge/fridgeTour.js";
import { HOME_TOUR } from "../features/homePage/homeTour.js";
import { INGREDIENTS_TOUR } from "../features/ingredients/ingredientsTour.js";
import { JOURNAL_TOUR } from "../features/journal/journalTour.js";
import { MENUS_TOUR } from "../features/menus/menusTour.js";
import { COOKING_TOUR } from "../features/recipes/cooking/cookingTour.js";
import { RECIPES_TOUR } from "../features/recipes/recipesTour.js";
import { RECEIVE_TOUR } from "../features/sharing/receive/receiveTour.js";
import { LISTS_TOUR } from "../features/shopping/listsTour.js";
import { SHOPPING_TOUR } from "../features/shopping/shoppingTour.js";
import { useScreenTour } from "../features/tours/useScreenTour.js";
import { useTourOffer } from "../features/tours/useTourOffer.js";
import {
  onBackup,
  onRecipeList,
  onWeek,
  onShoppingList,
  onShoppingLists,
  onJournalDays,
  onFoods,
  onReceiving,
  onCooking,
} from "./tourScreens.js";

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

// The tours of the screens for one task: what is left, receiving, cooking.
function useTaskTours(on, route) {
  const fridge = useTourOnScreen(on, FRIDGE_TOUR, onFoods(route));
  const receive = useTourOnScreen(on, RECEIVE_TOUR, onReceiving(route));
  const cooking = useTourOnScreen(on, COOKING_TOUR, onCooking(route));
  return { fridge, receive, cooking };
}

/**
 * The guided tours of the screens: the backup, a shopping list, the
 * shopping lists, the home page, the ingredient catalogue, the recipes, the
 * menus, the journal, what is left, receiving a list and cooking (2.10).
 * @param {object|null} repository The tour repository, or null without storage.
 * @param {{page: string, listId: string|null, inStore: boolean,
 *   drive: boolean, receive: boolean, prices: object|null}} route The screen.
 * @returns {{open: boolean, backup: object, home: object, shopping: object,
 *   lists: object, ingredients: object, recipes: object, menus: object,
 *   journal: object, fridge: object, receive: object, cooking: object,
 *   cardProps: object}} What the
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
  const tasks = useTaskTours(on, route);
  const pages = { home, shopping, lists, ingredients, recipes, menus, journal };
  const all = { backup, ...pages, ...tasks };
  const running = Object.values(all).find((run) => run.open);
  return {
    ...all,
    open: Boolean(running),
    cardProps: (running ?? backup).cardProps,
  };
}
