import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DishScreen } from "./DishScreen.jsx";
import { FoodsScreen } from "./FoodsScreen.jsx";
import { IdeasScreen } from "./IdeasScreen.jsx";
import { useFridge } from "./useFridge.js";

// The dish in the address, or a word that it is gone.
function Dish({ fridge, recipeId, ...rest }) {
  const { t } = useTranslation();
  const recipe = fridge.context.recipes.find(({ id }) => id === recipeId);
  return recipe ? (
    <DishScreen key={recipeId} {...{ fridge, recipe }} {...rest} />
  ) : (
    <p>{t("recipes.notFound")}</p>
  );
}

// The foods ticked stay from one screen to the next. An address opened
// straight on the dishes starts from those of last time.
function useTicked({ foods, saved }, step) {
  const [picked, setPicked] = useState(null);
  const [first, setFirst] = useState([]);
  const ticked = picked ?? (step === "foods" ? [] : saved);
  const tick = (keys) => {
    setPicked(keys);
    setFirst(first.filter((key) => keys.includes(key)));
  };
  const chosen = foods.filter(({ key }) => ticked.includes(key));
  return { ticked, tick, chosen, first, setFirst };
}

/**
 * Cooking with what is left (2.8, "Avec les ingrédients que j'ai"): the foods
 * at home, the dishes they make, then one of them. Nothing is counted: only
 * the foods ticked last time are kept.
 * @param {{repositories: object, shopping: object,
 *   route: {step: string, recipeId: string|null},
 *   onCooked: (cooked: object) => void,
 *   tourEntry?: import("react").ReactNode}} props The repositories of the menus
 *   and of the shopping, the screen, what to do once a dish is the dinner, and
 *   the entry of the tour of the foods.
 */
export function FridgePage({
  repositories,
  shopping,
  route,
  onCooked,
  tourEntry,
}) {
  const { t } = useTranslation();
  const { step, recipeId } = route;
  const { settings, weeks } = repositories;
  const fridge = useFridge(repositories);
  const { ticked, tick, chosen, first, setFirst } = useTicked(fridge, step);
  if (!fridge.ready) {
    return (
      <>
        <h1>{t("fridge.title")}</h1>
        {fridge.error && <p role="alert">{t("shopping.error.load")}</p>}
      </>
    );
  }
  if (step === "dish") {
    const props = { fridge, recipeId, shopping, weeks, onCooked };
    return <Dish {...props} foods={chosen} />;
  }
  if (step === "ideas") {
    return (
      <IdeasScreen {...{ fridge, first }} foods={chosen} onFirst={setFirst} />
    );
  }
  return (
    <FoodsScreen
      {...{ ticked, tourEntry, foods: fridge.foods, saved: fridge.saved }}
      onTick={tick}
      onNext={() => fridge.run(() => settings.setFridgeFoods(ticked))}
    />
  );
}
