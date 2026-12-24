import {
  COSTS,
  EQUIPMENT,
  MEALS,
  RECIPE_LANGUAGES,
  RECIPE_SOURCES,
  SEASONS,
} from "../../domain/recipes/recipeRules.js";
import {
  Choice,
  TextArea,
  TextField,
  Tick,
  TickGroup,
} from "./RecipeFields.jsx";
import { useRecipeTexts } from "./useRecipeTexts.js";

const NUMBERS = ["servings", "prepMinutes", "cookMinutes", "restMinutes"];

/** Title, servings, times and meals of a recipe form. */
export function RecipeBasics({ form, set }) {
  const { t } = useRecipeTexts();
  const label = (field) => t(`recipes.form.${field}`);
  return (
    <>
      <TextField
        label={label("title")}
        value={form.title}
        onChange={set("title")}
      />
      {NUMBERS.map((field) => (
        <TextField
          key={field}
          numeric
          label={label(field)}
          value={form[field]}
          onChange={set(field)}
        />
      ))}
      <TickGroup
        legend={label("meals")}
        options={MEALS}
        value={form.meals}
        text={(code) => t(`recipes.meal.${code}`)}
        onChange={set("meals")}
      />
    </>
  );
}

/** Steps, seasons and equipment of a recipe form. */
export function RecipeMore({ form, set }) {
  const { t } = useRecipeTexts();
  const group = (field, options, prefix) => (
    <TickGroup
      legend={t(`recipes.form.${field}`)}
      options={options}
      value={form[field]}
      text={(code) => t(`recipes.${prefix}.${code}`)}
      onChange={set(field)}
    />
  );
  return (
    <>
      <TextArea
        label={t("recipes.form.steps")}
        hint={t("recipes.form.stepsHint")}
        value={form.steps}
        onChange={set("steps")}
      />
      {group("seasons", SEASONS, "season")}
      {group("equipment", EQUIPMENT, "equipment")}
    </>
  );
}

/** Portable, cost, source, sharing and language of a recipe form. */
export function RecipeOrigin({ form, set }) {
  const { t } = useRecipeTexts();
  const label = (field) => t(`recipes.form.${field}`);
  const choice = (field, options, text) => (
    <Choice
      label={label(field)}
      value={String(form[field])}
      options={options}
      text={text}
      onChange={set(field)}
    />
  );
  const costs = ["", ...COSTS.map(String)];
  return (
    <>
      <Tick
        label={label("portable")}
        checked={form.portable}
        onChange={set("portable")}
      />
      {choice("cost", costs, (c) => t(`recipes.cost.${c || "none"}`))}
      {choice("source", RECIPE_SOURCES, (s) => t(`recipes.source.${s}`))}
      <Tick
        label={label("shareable")}
        checked={form.shareable}
        onChange={set("shareable")}
      />
      {choice("language", RECIPE_LANGUAGES, (l) => t(`recipes.language.${l}`))}
    </>
  );
}
