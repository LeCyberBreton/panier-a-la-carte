import { catalogue } from "../../data/catalogue/catalogue.js";
import { projectRecipes } from "../../domain/recipes/projectRecipes.js";

/**
 * A recipe of the project, from the embedded catalogue, or one of the user's.
 * @param {object} recipes The recipes repository.
 * @param {object|null} settings The settings repository, if storage works.
 * @param {string} recipeId The recipe.
 * @param {string} language The language of the interface.
 * @returns {Promise<object|undefined>} The recipe, if it exists.
 */
export async function readRecipe(recipes, settings, recipeId, language) {
  const project = catalogue.recipes.find((recipe) => recipe.id === recipeId);
  if (!project) {
    return recipes.get(recipeId);
  }
  const suspended = settings ? await settings.getSuspendedProjectRecipes() : [];
  return projectRecipes([project], language, suspended)[0];
}
