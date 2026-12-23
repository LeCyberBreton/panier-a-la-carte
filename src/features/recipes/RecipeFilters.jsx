import { useId } from "react";

import { EQUIPMENT, MEALS, SEASONS } from "../../domain/recipes/recipeRules.js";
import { activeFilters } from "../../domain/recipes/recipeSearch.js";
import { localDay, seasonOf } from "../../domain/recipes/seasons.js";
import { Choice, Tick, TickGroup } from "./RecipeFields.jsx";
import list from "./RecipeList.module.css";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

const TIMES = [10, 15, 20, 30, 45, 60];
// A select keeps text: the empty option stands for "no filter".
const fromText = (read) => (value) => (value === "" ? null : read(value));

function Choices({ filters, set, mains, entries }) {
  const { t, ingredient } = useRecipeTexts(entries);
  const choice = (name, options, text, read = (v) => v) => (
    <Choice
      label={t(`recipes.search.${name === "mainIngredientId" ? "main" : name}`)}
      value={filters[name] === null ? "" : String(filters[name])}
      options={["", ...options.map(String)]}
      text={(v) => (v === "" ? t("recipes.search.any") : text(v))}
      onChange={(value) => set(name)(fromText(read)(value))}
    />
  );
  return (
    <>
      {choice(
        "maxPrep",
        TIMES,
        (v) => t("recipes.search.minutes", { count: Number(v) }),
        Number,
      )}
      {choice("season", SEASONS, (v) => t(`recipes.season.${v}`))}
      <button
        type="button"
        className={styles.button}
        onClick={() => set("season")(seasonOf(localDay(new Date())))}
      >
        {t("recipes.search.currentSeason")}
      </button>
      {choice("meal", MEALS, (v) => t(`recipes.meal.${v}`))}
      {choice("mainIngredientId", mains, ingredient)}
    </>
  );
}

function Ticks({ filters, set }) {
  const { t } = useRecipeTexts();
  const tools = filters.equipment ?? EQUIPMENT;
  return (
    <>
      <Tick
        label={t("recipes.search.portable")}
        checked={filters.portable}
        onChange={set("portable")}
      />
      <TickGroup
        legend={t("recipes.search.equipment")}
        options={EQUIPMENT}
        value={tools}
        text={(code) => t(`recipes.equipment.${code}`)}
        onChange={(at) =>
          set("equipment")(at.length === EQUIPMENT.length ? null : at)
        }
      />
      <Tick
        label={t("recipes.search.suspended")}
        checked={filters.suspended}
        onChange={set("suspended")}
      />
    </>
  );
}

/**
 * The search in the titles and the filters of the recipe list (RCH-01 to
 * RCH-06), folded away but for the search, to save room on a phone.
 * @param {{filters: object, set: Function, clear: () => void,
 *   mains: string[], entries: object[]}} props The filters, their change,
 *   the ingredients that are the main food of a recipe, and every ingredient.
 */
export function RecipeFilters({ filters, set, clear, mains, entries }) {
  const { t } = useRecipeTexts();
  const id = useId();
  const count = activeFilters(filters).length + (filters.suspended ? 1 : 0);
  return (
    <>
      <label htmlFor={id}>{t("recipes.search.text")}</label>
      <input
        id={id}
        type="search"
        className={styles.field}
        value={filters.text}
        onChange={(event) => set("text")(event.target.value)}
      />
      <details className={list.filters}>
        <summary>
          {count
            ? t("recipes.search.filtersActive", { count })
            : t("recipes.search.filters")}
        </summary>
        <div className={styles.form}>
          <Choices {...{ filters, set, mains, entries }} />
          <Ticks filters={filters} set={set} />
        </div>
      </details>
      {count > 0 && (
        <button type="button" className={styles.button} onClick={clear}>
          {t("recipes.search.clear")}
        </button>
      )}
    </>
  );
}
