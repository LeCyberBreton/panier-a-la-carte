import { FridgePage } from "../features/fridge/FridgePage.jsx";
import { HomeTitle } from "../features/homePage/HomeTitle.jsx";
import { TourEntry } from "../features/tours/TourEntry.jsx";

/**
 * Cooking with what is left, when the address names it (2.8). A dish made the
 * dinner of today leads back to the home page, which says so.
 * @param {{route: object, storage: object, tours: object, trip: object}} options
 *   The screen in the address, the repositories, the guided tours, and what has
 *   just been done.
 * @returns {import("react").ReactElement|null} The screen, or null.
 */
export function fridgeScreen({ route, storage, tours, trip }) {
  if (!route.fridge) {
    return null;
  }
  const { weeks, people, settings, recipes, ingredients, shopping } = storage;
  const repositories = { weeks, people, settings, recipes, ingredients };
  if (!shopping || Object.values(repositories).some((store) => !store)) {
    return <HomeTitle />;
  }
  return (
    <FridgePage
      {...{ repositories, shopping }}
      route={route.fridge}
      tourEntry={<TourEntry {...tours.fridge.entryProps} />}
      onCooked={(cooked) => {
        trip.setCooked(cooked);
        window.location.hash = "#/home";
      }}
    />
  );
}
