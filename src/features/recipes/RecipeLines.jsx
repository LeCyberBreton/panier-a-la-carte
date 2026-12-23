import {
  addLine,
  changeLine,
  removeLine,
} from "../../domain/recipes/recipeLines.js";
import { IngredientPicker } from "./IngredientPicker.jsx";
import { Choice } from "./RecipeFields.jsx";
import { RecipeLine } from "./RecipeLine.jsx";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

/**
 * The ingredients of a recipe, found in the catalogue as they are typed
 * (REC-01), with their quantity, and the choice of the main food among them.
 * @param {{form: object, change: (form: object) => void, entries: object[]}}
 *   props The form, its change, and every ingredient.
 */
export function RecipeLines({ form, change, entries }) {
  const { t, byId, ingredient } = useRecipeTexts(entries);
  const ids = form.lines.map((line) => line.ingredientId);
  return (
    <fieldset className={styles.group}>
      <legend>{t("recipes.form.lines")}</legend>
      <ul className={styles.list}>
        {form.lines.map((line, index) => (
          <RecipeLine
            key={line.ingredientId}
            line={line}
            name={ingredient(line.ingredientId)}
            entry={byId.get(line.ingredientId)}
            onChange={(changes) => change(changeLine(form, index, changes))}
            onRemove={() => change(removeLine(form, index))}
          />
        ))}
      </ul>
      <IngredientPicker
        entries={entries}
        used={new Set(ids)}
        onAdd={(entry) => change(addLine(form, entry))}
      />
      <Choice
        label={t("recipes.form.main")}
        value={form.mainIngredientId}
        options={["", ...ids]}
        text={(id) => (id ? ingredient(id) : t("recipes.form.chooseMain"))}
        onChange={(mainIngredientId) => change({ ...form, mainIngredientId })}
      />
    </fieldset>
  );
}
