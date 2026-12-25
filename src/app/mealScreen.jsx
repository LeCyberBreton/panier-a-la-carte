import { JournalPage } from "../features/journal/JournalPage.jsx";
import { MenusPage } from "../features/menus/MenusPage.jsx";
import { RecipesPage } from "../features/recipes/RecipesPage.jsx";
import { TourEntry } from "../features/tours/TourEntry.jsx";

/**
 * The recipes or the menus, when the address names them.
 * @param {{route: object, storage: object, tours: object}} props The screen
 *   in the address, the repositories and the guided tours.
 * @returns {object|null} The screen, or null for another page.
 */
export function mealScreen({ route, storage, tours }) {
  if (route.recipes) {
    const tour = route.recipes.cooking ? tours.cooking : tours.recipes;
    return (
      <RecipesPage
        recipes={storage.recipes}
        ingredients={storage.ingredients}
        backup={storage.backup}
        settings={storage.settings}
        route={route.recipes}
        tourEntry={<TourEntry {...tour.entryProps} />}
        touring={tours.recipes.open}
      />
    );
  }
  if (route.menus) {
    return (
      <MenusPage
        weeks={storage.weeks}
        people={storage.people}
        settings={storage.settings}
        recipes={storage.recipes}
        ingredients={storage.ingredients}
        lists={storage.shopping.lists}
        items={storage.shopping.items}
        route={route.menus}
        tourEntry={<TourEntry {...tours.menus.entryProps} />}
        touring={tours.menus.open}
      />
    );
  }
  return null;
}

/**
 * The journal of symptoms, when the address names it (2.9).
 * @param {object} route The screen in the address.
 * @param {object} storage The repositories.
 * @param {object} tours The guided tours.
 * @returns {object|null} The screen, or null for another page.
 */
export function journalScreen(route, storage, tours) {
  return route.journal ? (
    <JournalPage
      journal={storage.journal}
      people={storage.people}
      weeks={storage.weeks}
      recipes={storage.recipes}
      settings={storage.settings}
      ingredients={storage.ingredients}
      route={route.journal}
      tourEntry={<TourEntry {...tours.journal.entryProps} />}
    />
  ) : null;
}
