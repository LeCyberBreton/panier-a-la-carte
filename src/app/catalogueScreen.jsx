import { IngredientScreen } from "../features/ingredients/IngredientScreen.jsx";
import { IngredientsScreen } from "../features/ingredients/IngredientsScreen.jsx";
import { TourEntry } from "../features/tours/TourEntry.jsx";
import { TrialScreen } from "../features/trial/TrialScreen.jsx";

// Keyed by ingredient, so that nothing of one sheet shows on another.
function Ingredients({ repository, substitutions, ingredientId, tourEntry }) {
  return ingredientId ? (
    <IngredientScreen
      key={ingredientId}
      repository={repository}
      substitutions={substitutions}
      ingredientId={ingredientId}
    />
  ) : (
    <IngredientsScreen repository={repository} tourEntry={tourEntry} />
  );
}

/**
 * The ingredient catalogue, a sheet, or the portion trial, when the address
 * asks for one of them and the storage is open.
 * @param {{route: object, storage: object, tours: object}} options
 * @returns {import("react").ReactElement|null} The screen, or null.
 */
export function catalogueScreen({ route, storage, tours }) {
  if (!storage.ingredients) {
    return null;
  }
  if (route.trial) {
    return (
      <TrialScreen
        key={route.trial.ingredientId}
        repository={storage.ingredients}
        substitutions={storage.substitutions}
        ingredientId={route.trial.ingredientId}
      />
    );
  }
  if (route.ingredients) {
    return (
      <Ingredients
        repository={storage.ingredients}
        substitutions={storage.substitutions}
        ingredientId={route.ingredients.ingredientId}
        tourEntry={<TourEntry {...tours.ingredients.entryProps} />}
      />
    );
  }
  return null;
}
