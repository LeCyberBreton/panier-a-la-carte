import { useTranslation } from "react-i18next";

import { mondayOf } from "../../domain/menus/dates.js";
import { servedRecipeId } from "../../domain/menus/leftovers.js";
import { today } from "../../domain/menus/today.js";
import { LinkCard } from "../../ui/components/Card.jsx";
import { Moon } from "../../ui/icons/index.js";
import { useWeek } from "../menus/useWeek.js";
import styles from "./Home.module.css";

// The dinner of today: its name and where it leads, the recipe to cook, or
// the meal when it has none.
function dinnerOf(week, monday, recipeOf) {
  const day = today();
  const index = week.slots.findIndex(
    ({ date, meal }) => date === day && meal === "dinner",
  );
  const slot = week.slots[index];
  if (!slot || slot.state === "noMeal") {
    return null;
  }
  const recipe = recipeOf(servedRecipeId(week.slots, index));
  if (recipe) {
    return { title: recipe.title, href: `#/recipes/${recipe.id}` };
  }
  return slot.freeText
    ? { title: slot.freeText, href: `#/menus/${monday}/${index}` }
    : null;
}

/**
 * What is for dinner today, if a dish is chosen: one tap opens its recipe
 * (A13).
 * @param {{weeks: object, people: object, settings: object,
 *   recipeOf: (id: string|null) => object|undefined}} props The repositories,
 *   and the recipe of an identifier.
 */
export function Tonight({ weeks, people, settings, recipeOf }) {
  const { t } = useTranslation();
  const monday = mondayOf(today());
  const { value } = useWeek({ weeks, people, settings, monday });
  const dinner = value?.week && dinnerOf(value.week, monday, recipeOf);
  return (
    dinner && (
      <LinkCard href={dinner.href} icon={Moon}>
        <span className={styles.above}>{t("home.tonight")}</span>
        <span className={styles.dish}>{dinner.title}</span>
      </LinkCard>
    )
  );
}
