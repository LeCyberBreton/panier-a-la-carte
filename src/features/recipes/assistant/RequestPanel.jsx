import { MEALS } from "../../../domain/recipes/recipeRules.js";
import { IconAction } from "../../../ui/components/IconAction.jsx";
import { IngredientPicker } from "../IngredientPicker.jsx";
import { TextArea, TextField, TickGroup } from "../RecipeFields.jsx";
import styles from "../Recipes.module.css";
import { useRecipeTexts } from "../useRecipeTexts.js";
import { CopyRequest } from "./CopyRequest.jsx";

function Exclusions({ choices, set, entries }) {
  const { t, ingredient } = useRecipeTexts(entries);
  const { exclusions } = choices;
  return (
    <fieldset className={styles.group}>
      <legend>{t("recipes.assistant.exclusions")}</legend>
      <ul className={styles.list}>
        {exclusions.map((id) => (
          <li key={id} className={styles.line}>
            <span className={styles.name}>{ingredient(id)}</span>
            <IconAction
              kind="remove"
              label={t("recipes.assistant.removeExclusion", {
                name: ingredient(id),
              })}
              onClick={() =>
                set("exclusions")(exclusions.filter((other) => other !== id))
              }
            />
          </li>
        ))}
      </ul>
      <IngredientPicker
        entries={entries}
        used={new Set(exclusions)}
        onAdd={(entry) => set("exclusions")([...exclusions, entry.id])}
      />
    </fieldset>
  );
}

/**
 * The choices of a request to an assistant, the request itself, shown before
 * it is copied (REC-20, REC-21), and what copying it sends (REC-22).
 * @param {{request: object, entries: object[]}} props The request and its
 *   choices, and every ingredient.
 */
export function RequestPanel({ request, entries }) {
  const { t } = useRecipeTexts();
  const { choices, set, text } = request;
  const label = (name) => t(`recipes.assistant.${name}`);
  return (
    <section className={styles.form} aria-label={label("request")}>
      <h2>{label("request")}</h2>
      <TickGroup
        legend={t("recipes.form.meals")}
        options={MEALS}
        value={choices.meals}
        text={(code) => t(`recipes.meal.${code}`)}
        onChange={set("meals")}
      />
      {["servings", "maxPrep", "maxCook"].map((name) => (
        <TextField
          key={name}
          numeric
          label={label(name)}
          value={choices[name]}
          onChange={set(name)}
        />
      ))}
      <Exclusions choices={choices} set={set} entries={entries} />
      <TextArea
        label={label("other")}
        value={choices.other}
        onChange={set("other")}
      />
      <p className={styles.notice}>{label("warning")}</p>
      {text ? <CopyRequest text={text} /> : <p>{label("chooseMeal")}</p>}
    </section>
  );
}
