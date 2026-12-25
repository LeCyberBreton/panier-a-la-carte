import { stepsOf } from "../../domain/recipes/cookingSteps.js";
import { recipeAddress } from "../../domain/recipes/recipeAddress.js";
import { ButtonLink } from "../../ui/components/Button.jsx";
import { ChefHat } from "../../ui/icons/index.js";
import { AddToMenu } from "./AddToMenu.jsx";
import { useRecipeTexts } from "./useRecipeTexts.js";

/**
 * What to do with a recipe: cook it, step by step, for the people chosen, and
 * add it to the menu. A recipe without steps can only be added (SIM-12).
 * @param {{recipe: object, amount: object}} props The recipe, and for how
 *   many it is made.
 */
export function MainActions({ recipe, amount }) {
  const { t } = useRecipeTexts();
  const cooks = stepsOf(recipe.steps).length > 0;
  return (
    <AddToMenu recipe={recipe}>
      {cooks ? (
        <ButtonLink
          variant="primary"
          icon={ChefHat}
          href={recipeAddress(recipe.id, amount, "cook")}
        >
          {t("recipes.cooking.start")}
        </ButtonLink>
      ) : null}
    </AddToMenu>
  );
}
