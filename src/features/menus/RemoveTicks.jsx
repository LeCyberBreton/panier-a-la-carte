import { Card } from "../../ui/components/Card.jsx";
import { Icon } from "../../ui/Icon.jsx";
import { MEAL_ICONS } from "./mealIcons.js";
import styles from "./RemoveMeals.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { useSlotLine } from "./useSlotLine.js";
import week from "./Week.module.css";

// A tick for several meals at once: half ticked when only some of them are.
function GroupTick({ places, ticks, children, ...rest }) {
  const count = places.filter((place) => ticks.ticked.includes(place)).length;
  const every = count === places.length;
  return (
    <label className={styles.group}>
      <input
        type="checkbox"
        checked={every}
        ref={(input) => {
          if (input) {
            input.indeterminate = count > 0 && !every;
          }
        }}
        onChange={() => ticks.toggle(places, !every)}
        {...rest}
      />
      {children}
    </label>
  );
}

function MealTick({ place, planning, ticks }) {
  const { t, day, meal, mealShort } = useMenuTexts();
  const slots = planning.value.week.slots;
  const slot = slots[place];
  const { dish } = useSlotLine({ slot, week: planning.value.week, planning });
  const name = t("menus.openSlot", {
    meal: meal(slot.meal),
    day: day(slot.date),
  });
  const on = ticks.ticked.includes(place);
  return (
    <li>
      <label className={week.meal}>
        <input
          type="checkbox"
          className={styles.tick}
          checked={on}
          aria-label={`${name}, ${dish}`}
          onChange={() => ticks.toggle([place], !on)}
        />
        <span className={week.when}>
          <Icon glyph={MEAL_ICONS[slot.meal]} />
          <span>{mealShort(slot.meal)}</span>
        </span>
        <span className={week.dish}>{dish}</span>
      </label>
    </li>
  );
}

/**
 * The meals to delete, to tick one by one, by day, or the whole week. Only
 * those that hold a dish are shown; the days past are not folded, so that all
 * that is ticked is in sight.
 * @param {{planning: object, ticks: object}} props The planning of the week
 *   and what useMealTicks gives.
 */
export function RemoveTicks({ planning, ticks }) {
  const { t, day, weekday, number } = useMenuTexts();
  const { slots } = planning.value.week;
  const dates = [...new Set(ticks.all.map((place) => slots[place].date))];
  return (
    <>
      <Card className={week.day}>
        <GroupTick places={ticks.all} ticks={ticks}>
          {t("menus.removeWeek")}
        </GroupTick>
      </Card>
      {dates.map((date) => {
        const places = ticks.all.filter((place) => slots[place].date === date);
        return (
          <Card
            as="section"
            key={date}
            className={week.day}
            aria-label={day(date)}
          >
            <h2>
              {weekday(date)} {number(date)}
            </h2>
            <GroupTick
              {...{ places, ticks }}
              aria-label={t("menus.removeDayOf", { day: day(date) })}
            >
              {t("menus.removeDay")}
            </GroupTick>
            <ul className={week.slots}>
              {places.map((place) => (
                <MealTick key={place} {...{ place, planning, ticks }} />
              ))}
            </ul>
          </Card>
        );
      })}
    </>
  );
}
