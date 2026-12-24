import { useState } from "react";

import { MEALS } from "../../domain/recipes/recipeRules.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Icon } from "../../ui/Icon.jsx";
import { ChevronRight, SlidersHorizontal } from "../../ui/icons/index.js";
import { MEAL_ICONS } from "./mealIcons.js";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import week from "./Week.module.css";

// One tick for each meal; the last one cannot be unticked.
function Ticks({ planned, onToggle }) {
  const { t, meal: name } = useMenuTexts();
  return (
    <>
      {MEALS.map((meal) => {
        const on = planned.includes(meal);
        return (
          <label key={meal} className={styles.tick}>
            <input
              type="checkbox"
              checked={on}
              disabled={on && planned.length === 1}
              onChange={() => onToggle(meal, !on)}
            />
            <Icon glyph={MEAL_ICONS[meal]} />
            {name(meal)}
          </label>
        );
      })}
      <p className={styles.plannedHelp}>{t("menus.plannedHelp")}</p>
    </>
  );
}

/**
 * The meals the household plans, for every week (MEN-32), on one line that
 * opens them (A15): one unticked shows no more, is not filled and buys
 * nothing, and comes back as it was.
 * @param {{planning: object, settings: object}} props The planning of the
 *   week and the settings repository.
 */
export function PlannedMeals({ planning, settings }) {
  const { t, mealShort } = useMenuTexts();
  const [open, setOpen] = useState(false);
  const { planned } = planning.value;
  const names = planned.map((meal) => mealShort(meal).toLocaleLowerCase());
  return (
    <>
      <button
        type="button"
        className={week.planned}
        aria-haspopup="dialog"
        data-tour="menus-planned"
        onClick={() => setOpen(true)}
      >
        <Icon glyph={SlidersHorizontal} />
        <span>{t("menus.plannedShort", { meals: names.join(", ") })}</span>
        <Icon glyph={ChevronRight} />
      </button>
      {open && (
        <BottomSheet
          closable
          title={t("menus.planned")}
          onClose={() => setOpen(false)}
        >
          <Ticks
            planned={planned}
            onToggle={(meal, on) =>
              planning.run(() => settings.setMealPlanned(meal, on))
            }
          />
        </BottomSheet>
      )}
    </>
  );
}
