import { catalogueScreen } from "./catalogueScreen.jsx";
import { fridgeScreen } from "./fridgeScreen.jsx";
import { homeScreen } from "./homeScreen.jsx";
import { HouseholdPage } from "./HouseholdPage.jsx";
import { journalScreen, mealScreen } from "./mealScreen.jsx";
import { MoreScreen } from "./MoreScreen.jsx";
import { ShoppingPage } from "./ShoppingPage.jsx";

/**
 * The screen in the address.
 * @param {{route: object, storage: object, restore: object, tours: object,
 *   trip: {done: object|null, setDone: (done: object|null) => void,
 *   cooked: object|null, setCooked: (cooked: object|null) => void}}} props
 *   The address, the repositories, what a restore changes, the guided tours,
 *   the trip that has just ended and the dish just chosen for tonight.
 */
export function Screen({ route, storage, restore, tours, trip }) {
  const options = { route, storage, tours };
  const found =
    catalogueScreen(options) ??
    homeScreen({ ...options, trip }) ??
    fridgeScreen({ ...options, trip }) ??
    mealScreen(options) ??
    journalScreen(route, storage, tours);
  if (found) {
    return found;
  }
  if (route.page === "more") {
    return <MoreScreen storage={storage} />;
  }
  if (route.page === "household") {
    return (
      <HouseholdPage
        settings={storage.settings}
        people={storage.people}
        ingredients={storage.ingredients}
        route={route.household}
        stores={storage.shopping?.stores}
        backup={storage.backup}
        {...restore}
        tourEntryProps={tours.backup.entryProps}
        touring={tours.backup.open}
      />
    );
  }
  return (
    <ShoppingPage
      shopping={storage.shopping}
      route={route}
      onFinished={trip.setDone}
      tourEntryProps={tours.shopping.entryProps}
      listsTourEntryProps={tours.lists.entryProps}
      receiveTourEntryProps={tours.receive.entryProps}
    />
  );
}
