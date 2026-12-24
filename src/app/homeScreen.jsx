import { HomeScreen } from "../features/homePage/HomeScreen.jsx";
import { HomeTitle } from "../features/homePage/HomeTitle.jsx";
import { TourEntry } from "../features/tours/TourEntry.jsx";

/**
 * The home page, when the address names it or nothing else (A13).
 * @param {{route: object, storage: object, tours: object, trip: object}}
 *   options The screen in the address, the repositories, the guided tours,
 *   and the trip that has just ended.
 * @returns {import("react").ReactElement|null} The screen, or null.
 */
export function homeScreen({ route, storage, tours, trip }) {
  if (route.page !== "home") {
    return null;
  }
  const { weeks, people, settings, recipes, ingredients, shopping } = storage;
  const stores = { weeks, people, settings, recipes, ingredients };
  if (!shopping || Object.values(stores).some((store) => !store)) {
    return <HomeTitle />;
  }
  return (
    <HomeScreen
      repositories={{ ...stores, lists: shopping.lists, items: shopping.items }}
      shopping={shopping}
      trip={trip}
      tourEntry={<TourEntry {...tours.home.entryProps} />}
    />
  );
}
