import { useTranslation } from "react-i18next";

import { mondayOf } from "../../domain/menus/dates.js";
import { servedRecipeId } from "../../domain/menus/leftovers.js";
import { mealAmount } from "../../domain/menus/mealAmount.js";
import { today } from "../../domain/menus/today.js";
import { slotOf } from "../../domain/menus/week.js";
import {
  amountFor,
  recipeAddress,
} from "../../domain/recipes/recipeAddress.js";
import { LinkCard } from "../../ui/components/Card.jsx";
import { Moon } from "../../ui/icons/index.js";
import { useWeek } from "../menus/useWeek.js";
import styles from "./Home.module.css";

// The dinner of today: its name and where it leads, the recipe to cook for
// those who eat, or the meal when it has none; "free" when nothing is chosen
// yet. With nobody in the household, it is for the number told with the
// leftovers (DIS-06).
function dinnerOf({ week, everyone, planned, eaters }, monday, recipeOf) {
  const free = planned.includes("dinner");
  if (!week) {
    return { free };
  }
  const { index } = slotOf(today(), "dinner");
  const slot = week.slots[index];
  if (slot.state === "noMeal") {
    return { free: false };
  }
  const recipe = recipeOf(servedRecipeId(week.slots, index));
  if (recipe) {
    const told = eaters ? amountFor(eaters) : null;
    const amount = mealAmount(week.slots, index, everyone) ?? told;
    return { title: recipe.title, href: recipeAddress(recipe.id, amount) };
  }
  return slot.freeText
    ? { title: slot.freeText, href: `#/menus/${monday}/${index}` }
    : { free };
}

/**
 * What is for dinner today, if a dish is chosen: one tap opens its recipe
 * (A13). Else the way to cook with what is left (2.8), from the first day, as
 * long as dinners are planned.
 * @param {{weeks: object, people: object, settings: object,
 *   recipeOf: (id: string|null) => object|undefined}} props The repositories,
 *   and the recipe of an identifier.
 */
export function Tonight({ weeks, people, settings, recipeOf }) {
  const { t } = useTranslation();
  const monday = mondayOf(today());
  const { value } = useWeek({ weeks, people, settings, monday });
  const dinner = value && dinnerOf(value, monday, recipeOf);
  if (!dinner?.title && !dinner?.free) {
    return null;
  }
  return (
    <LinkCard href={dinner.href ?? "#/fridge"} icon={Moon}>
      <span className={styles.above}>
        {t(dinner.free ? "home.tonightFree" : "home.tonight")}
      </span>
      <span className={styles.dish}>{dinner.title ?? t("fridge.entry")}</span>
    </LinkCard>
  );
}
