import { emptyRecipeForm } from "../recipeForm.js";

const text = (value) => (value === null ? "" : String(value));

// One line per ingredient: a second mention adds to the first.
function linesOf(lines) {
  const byId = new Map();
  for (const { entry, quantity } of lines) {
    const known = byId.get(entry.id);
    if (!known) {
      byId.set(entry.id, { entry, quantity });
    } else if (known.quantity !== null && quantity !== null) {
      known.quantity += quantity;
    }
  }
  return [...byId.values()].map(({ entry, quantity }) => ({
    ingredientId: entry.id,
    quantity: text(quantity),
    unit: entry.unit,
    optional: false,
  }));
}

/**
 * Turns a pasted recipe, once its lines are checked, into the form of a new
 * recipe, to complete and save (REC-10). A pasted recipe comes from someone
 * else: it is not shareable by default (2.7, S17).
 * @param {object} pasted What `readPastedRecipe` found.
 * @param {object[]} lines The lines kept, each with its ingredient.
 * @param {"fr"|"en"} language The language of the interface.
 * @param {object} [more] Other fields of the form, such as those an
 *   assistant gives (meals, seasons…) and its source.
 * @returns {object} The fields of the form.
 */
export function importedForm(pasted, lines, language, more = {}) {
  const form = emptyRecipeForm(language);
  const kept = linesOf(lines);
  return {
    ...form,
    title: pasted.title,
    servings: pasted.servings ? String(pasted.servings) : form.servings,
    prepMinutes: text(pasted.prepMinutes),
    cookMinutes: text(pasted.cookMinutes ?? 0),
    restMinutes: text(pasted.restMinutes),
    steps: pasted.steps,
    lines: kept,
    mainIngredientId: kept[0]?.ingredientId ?? "",
    source: "thirdParty",
    shareable: false,
    ...more,
  };
}
