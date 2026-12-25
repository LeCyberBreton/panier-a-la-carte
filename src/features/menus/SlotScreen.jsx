import { changeShown } from "../../domain/menus/plannedMeals.js";
import { withCourses } from "../../domain/menus/withCourses.js";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Card } from "../../ui/components/Card.jsx";
import { CalendarOff, Undo2 } from "../../ui/icons/index.js";
import { RecipePicker } from "./RecipePicker.jsx";
import styles from "./Slot.module.css";
import { SlotDish } from "./SlotDish.jsx";
import { SlotGuests } from "./SlotGuests.jsx";
import { SlotIdeas } from "./SlotIdeas.jsx";
import { SlotMore } from "./SlotMore.jsx";
import { useMenuPlanning } from "./useMenuPlanning.js";
import { useMenuTexts } from "./useMenuTexts.js";

// A meal not planned, reached from a recipe: the way to plan it (MEN-32).
function NotPlanned({ onPlan }) {
  const { t } = useMenuTexts();
  return (
    <>
      <p>{t("menus.notPlanned")}</p>
      <Button variant="primary" onClick={onPlan}>
        {t("menus.planMeal")}
      </Button>
    </>
  );
}

// No meal: said, with the way to have it again, its dish as it was (A15).
function NoMeal({ slot, set }) {
  const { t } = useMenuTexts();
  const filled = slot.recipeId ? "proposed" : "toFill";
  const back = () => set({ state: slot.leftovers ? "leftovers" : filled });
  return (
    <Card as="section" className={styles.card}>
      <h2 className={styles.dish}>{t("menus.noMeal")}</h2>
      <Button wide icon={Undo2} onClick={back}>
        {t("menus.mealBack")}
      </Button>
    </Card>
  );
}

// A planned meal (A15): its dish, other ideas, who eats, no meal, then all
// that is rarer in one fold. A recipe brought from its sheet comes first.
function PlannedSlot({ planning, index, set, pick, leave }) {
  const { t } = useMenuTexts();
  const { value, context } = planning;
  const { week, everyone } = value;
  const slot = week.slots[index];
  if (slot.state === "noMeal") {
    return <NoMeal slot={slot} set={set} />;
  }
  const other = slot.freeText || slot.leftovers;
  const choose = (recipeId) => leave({ recipeId, state: "proposed" });
  return (
    <>
      {pick && !other && context && (
        <RecipePicker {...{ week, index, context, set, pick }} />
      )}
      {(other || slot.recipeId) && <SlotDish {...{ planning, index, set }} />}
      {!other && <SlotIdeas {...{ planning, index }} onChoose={choose} />}
      <SlotGuests slot={slot} everyone={everyone} set={set} />
      <Button
        wide
        icon={CalendarOff}
        onClick={() => leave({ state: "noMeal" })}
      >
        {t("menus.noMeal")}
      </Button>
      <SlotMore {...{ planning, index, set }} picking={Boolean(pick)} />
    </>
  );
}

/**
 * One meal of a week: its dish, three others, its guests, no meal, and the
 * rest in one fold (A15). Each change is kept at once; a dish chosen or no
 * meal then leads back to the week, where it shows.
 * @param {{weeks: object, people: object, settings: object, recipes: object,
 *   ingredients: object, monday: string, index: number,
 *   pick?: string|null}} props The
 *   repositories, the week and the slot.
 */
export function SlotScreen(props) {
  const { weeks, settings, monday, index } = props;
  const { t, weekday, mealShort } = useMenuTexts();
  const planning = useMenuPlanning(props);
  const { value, error, run } = planning;
  const slot = value?.week?.slots[index];
  // A dish chosen by hand comes with its cheese and its dessert (MEN-34).
  const set = (changes) => {
    const change = changeShown(slot, changes);
    const full = withCourses(value.week, index, change, planning.context);
    return run(() => weeks.setSlot(value.week.id, index, full));
  };
  const leave = async (changes) => {
    if (await set(changes)) {
      window.location.hash = `#/menus/${monday}`;
    }
  };
  const planned = slot && value.planned.includes(slot.meal);
  const title =
    slot &&
    t("menus.slotTitle", {
      day: weekday(slot.date),
      meal: mealShort(slot.meal).toLocaleLowerCase(),
    });
  return (
    <>
      <BackLink href={`#/menus/${monday}`}>{t("menus.backToWeek")}</BackLink>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {value && <h1>{title ?? t("menus.slotNotFound")}</h1>}
      {slot && !planned && (
        <NotPlanned
          onPlan={() => run(() => settings.setMealPlanned(slot.meal, true))}
        />
      )}
      {planned && (
        <PlannedSlot {...{ planning, index, set, leave }} pick={props.pick} />
      )}
    </>
  );
}
