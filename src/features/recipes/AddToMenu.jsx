import { useState } from "react";

import { addDays, localDate } from "../../domain/menus/dates.js";
import { slotOf } from "../../domain/menus/week.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { CalendarDays, ChevronRight } from "../../ui/icons/index.js";
import cards from "./RecipeList.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

// The next seven days, from today.
const nextDays = () =>
  [0, 1, 2, 3, 4, 5, 6].map((n) => addDays(localDate(), n));

// A choice among a few, with its question as its label.
function Choice({ label, value, options, onChange }) {
  return (
    <label className={cards.choice}>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([code, text]) => (
          <option key={code} value={code}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

// Which day and which meal, then the way to that meal.
function Where({ recipe }) {
  const { t, language } = useRecipeTexts();
  const days = nextDays();
  const [day, setDay] = useState(days[0]);
  const [meal, setMeal] = useState(recipe.meals[0]);
  const format = new Intl.DateTimeFormat(language, {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const { monday, index } = slotOf(day, meal);
  return (
    <>
      <Choice
        label={t("recipes.toMenu.day")}
        value={day}
        options={days.map((d) => [d, format.format(new Date(`${d}T12:00Z`))])}
        onChange={setDay}
      />
      <Choice
        label={t("recipes.toMenu.meal")}
        value={meal}
        options={recipe.meals.map((m) => [m, t(`recipes.meal.${m}`)])}
        onChange={setMeal}
      />
      <p>{t("recipes.toMenu.note")}</p>
      <ButtonLink
        variant="primary"
        after={ChevronRight}
        href={`#/menus/${monday}/${index}/${recipe.id}`}
      >
        {t("recipes.toMenu.open")}
      </ButtonLink>
    </>
  );
}

/**
 * "Add to the menu", at the bottom of a recipe (SIM-12): a day and a meal,
 * then the page of that meal, where the recipe is found and chosen with the
 * checks of a hand choice (2.2).
 * @param {{recipe: object, children?: import("react").ReactNode}} props The
 *   recipe, and what comes first when this is not the main action.
 */
export function AddToMenu({ recipe, children = null }) {
  const { t } = useRecipeTexts();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Dock>
        {children}
        <Button
          variant={children ? "secondary" : "primary"}
          wide
          icon={CalendarDays}
          onClick={() => setOpen(true)}
        >
          {t("recipes.toMenu.button")}
        </Button>
      </Dock>
      {open && (
        <BottomSheet
          title={t("recipes.toMenu.button")}
          onClose={() => setOpen(false)}
        >
          <Where recipe={recipe} />
        </BottomSheet>
      )}
    </>
  );
}
