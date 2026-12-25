import {
  CHEESE_MILKS,
  CHEESE_PASTES,
  OWN_CATEGORIES,
} from "../../domain/ingredients/courses.js";
import { Choice } from "./Choice.jsx";
import { useIngredientTexts } from "./ingredientTexts.js";
import styles from "./Ingredients.module.css";

/** A food that the menus propose neither as a cheese nor as a dessert. */
export const NO_CATEGORY = { category: null, cheeseTypes: [] };

// One type among some, or none when it is not known.
function CheeseType({ name, types, value, onChange }) {
  const { t } = useIngredientTexts();
  const others = value.filter((type) => !types.includes(type));
  return (
    <Choice
      label={t(`ingredients.category.${name}`)}
      value={types.find((type) => value.includes(type)) ?? ""}
      options={["", ...types]}
      onChange={(type) => onChange(type ? [...others, type] : others)}
      text={(type) =>
        t(type ? `ingredients.cheese.${type}` : "ingredients.category.unknown")
      }
    />
  );
}

/**
 * What a food of the user's own is: a cheese, with its types, a yoghurt, a
 * fruit or another dessert, so that the menus can propose it (CAT-08).
 * @param {{value: {category: string|null, cheeseTypes: string[]},
 *   onChange: (value: object) => void}} props The category, and what to do
 *   with another.
 */
export function CategoryFields({ value, onChange }) {
  const { t } = useIngredientTexts();
  const { category, cheeseTypes } = value;
  const setTypes = (types) => onChange({ category, cheeseTypes: types });
  return (
    <>
      <Choice
        label={t("ingredients.category.label")}
        value={category ?? ""}
        options={["", ...OWN_CATEGORIES]}
        onChange={(code) =>
          onChange({ ...NO_CATEGORY, category: code || null })
        }
        text={(code) => t(`ingredients.category.${code || "none"}`)}
      />
      {category === "cheese" && (
        <>
          <CheeseType
            name="paste"
            types={CHEESE_PASTES}
            value={cheeseTypes}
            onChange={setTypes}
          />
          <CheeseType
            name="milk"
            types={CHEESE_MILKS}
            value={cheeseTypes}
            onChange={setTypes}
          />
        </>
      )}
      {category && (
        <p className={styles.detail}>{t("ingredients.category.note")}</p>
      )}
    </>
  );
}
