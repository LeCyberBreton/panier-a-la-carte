import { useId, useState } from "react";

import { searchIngredients } from "../../domain/ingredients/search.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import styles from "./Recipes.module.css";

// Enough matches to choose from on a phone screen.
const SHOWN = 6;

/**
 * A search of the catalogue that forgives accents and plurals (CAT-02), to add
 * an ingredient to a recipe (REC-01).
 * @param {{entries: object[], used: Set<string>,
 *   onAdd: (entry: object) => void, label?: string}} props Every ingredient,
 *   those already chosen, what to do with the one chosen, and the label of
 *   the search when it is not to add to a recipe.
 */
export function IngredientPicker({ entries, used, onAdd, label = null }) {
  const { t, name, language } = useIngredientTexts();
  const id = useId();
  const [query, setQuery] = useState("");
  const found = query.trim()
    ? searchIngredients(entries, query, language)
        .filter((entry) => !used.has(entry.id))
        .slice(0, SHOWN)
    : [];
  const add = (entry) => {
    onAdd(entry);
    setQuery("");
  };
  return (
    <>
      <label htmlFor={id}>{label ?? t("recipes.form.addIngredient")}</label>
      <input
        id={id}
        type="search"
        className={styles.field}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query.trim() && found.length === 0 && <p>{t("recipes.form.noMatch")}</p>}
      {found.map((entry) => (
        <button
          key={entry.id}
          type="button"
          className={styles.button}
          aria-label={t("recipes.form.add", { name: name(entry) })}
          onClick={() => add(entry)}
        >
          {name(entry)}
        </button>
      ))}
    </>
  );
}
