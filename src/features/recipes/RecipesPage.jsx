import { useTranslation } from "react-i18next";

import { recipeAddress } from "../../domain/recipes/recipeAddress.js";
import { AssistantScreen } from "./assistant/AssistantScreen.jsx";
import { CookingScreen } from "./cooking/CookingScreen.jsx";
import { RecipeBackupScreen } from "./backup/RecipeBackupScreen.jsx";
import { RecipeFormScreen } from "./RecipeFormScreen.jsx";
import { RecipeScreen } from "./RecipeScreen.jsx";
import { RecipesScreen } from "./RecipesScreen.jsx";

// The screens that work on one task: backup, assistant, cooking or form.
function taskScreen({
  recipes,
  ingredients,
  backup,
  settings,
  route,
  tourEntry,
}) {
  const { creating, assisting, backingUp, recipeId, editing } = route;
  if (route.cooking) {
    return (
      <CookingScreen
        tourEntry={tourEntry}
        key={recipeId}
        {...{ recipes, ingredients, settings, recipeId }}
        amount={route.amount}
      />
    );
  }
  if (backingUp) {
    return <RecipeBackupScreen backup={backup} settings={settings} />;
  }
  if (assisting) {
    return <AssistantScreen recipes={recipes} ingredients={ingredients} />;
  }
  if (creating || editing) {
    return (
      <RecipeFormScreen
        key={recipeId ?? "new"}
        {...{ recipes, ingredients, recipeId }}
      />
    );
  }
  return null;
}

/**
 * The recipes, one of them, or the form of one (2.7). Each screen is keyed by
 * its recipe, so that nothing of one shows on another.
 * @param {{recipes: object|null, ingredients: object|null,
 *   backup: object|null, settings: object|null,
 *   route: {creating: boolean, assisting: boolean,
 *   recipeId: string|null, editing: boolean, cooking: boolean,
 *   amount: object|null}, tourEntry?: object,
 *   touring?: boolean}} props The repositories, null without storage, the
 *   screen to show, the entry of its tour, and whether that of the list runs.
 */
export function RecipesPage(props) {
  const { recipes, ingredients, settings, route } = props;
  const { tourEntry = null, touring = false } = props;
  const { t } = useTranslation();
  if (!recipes || !ingredients) {
    return <h1>{t("recipes.title")}</h1>;
  }
  const task = taskScreen(props);
  if (task) {
    return task;
  }
  const { recipeId } = route;
  return recipeId ? (
    <RecipeScreen
      key={recipeAddress(recipeId, route.amount)}
      {...{ recipes, ingredients, settings, recipeId }}
      amount={route.amount}
    />
  ) : (
    <RecipesScreen
      recipes={recipes}
      ingredients={ingredients}
      settings={settings}
      tourEntry={tourEntry}
      touring={touring}
    />
  );
}
