import { dateLimits, dateSettings } from "../../domain/menus/limits.js";
import { weekDates } from "../../domain/menus/dates.js";
import { today } from "../../domain/menus/today.js";
import { Card } from "../../ui/components/Card.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import { Icon } from "../../ui/Icon.jsx";
import {
  ChevronRight,
  Coffee,
  Cookie,
  Moon,
  Sun,
} from "../../ui/icons/index.js";
import head from "./DayHeader.module.css";
import styles from "./Menus.module.css";
import { SlotSummary } from "./SlotSummary.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

// What a date holds of its own, when it differs from its day: a free day, or
// times forced for it (MEN-04, MEN-05). Otherwise nothing is said here: the
// times of a day are read in its detail (I6).
function DayLimits({ date, week, limits }) {
  const { t, limits: limitText } = useMenuTexts();
  const own = dateSettings(week, date);
  if (!own.free && !own.limits) {
    return null;
  }
  const parts = [
    own.free && t("menus.freeDayShort"),
    limitText(dateLimits(limits, week, date)),
  ];
  return <p className={head.limits}>{parts.filter(Boolean).join(" · ")}</p>;
}

// The name of a day leads to its detail, where its times are set.
function DayTitle({ date, week, level }) {
  const { day } = useMenuTexts();
  const Heading = `h${level}`;
  return (
    <Heading>
      <a className={head.dayLink} href={`#/menus/${week.startDate}/${date}`}>
        {day(date)}
        <Icon glyph={ChevronRight} />
      </a>
    </Heading>
  );
}

// A drawing for each meal of the day, beside its name.
const MEAL_ICONS = {
  breakfast: Coffee,
  lunch: Sun,
  snack: Cookie,
  dinner: Moon,
};

// The whole line of a meal leads to it: its drawing, its name, what it holds.
function Slot({ slot, index, week, planning }) {
  const { t, day, meal } = useMenuTexts();
  return (
    <li className={styles.slot}>
      <a
        className={styles.meal}
        href={`#/menus/${week.startDate}/${index}`}
        aria-label={t("menus.openSlot", {
          meal: meal(slot.meal),
          day: day(slot.date),
        })}
      >
        <span className={styles.mealIcon}>
          <Icon glyph={MEAL_ICONS[slot.meal]} />
        </span>
        <span className={styles.mealText}>
          <span className={styles.mealName}>{meal(slot.meal)}</span>
          <SlotSummary slot={slot} week={week} planning={planning} />
        </span>
        <Icon glyph={ChevronRight} />
      </a>
    </li>
  );
}

function Day({ date, week, planning, level = 2 }) {
  const { day } = useMenuTexts();
  const slots = week.slots
    .map((slot, index) => ({ slot, index }))
    .filter(({ slot }) => slot.date === date);
  return (
    <Card as="section" className={styles.day} aria-label={day(date)}>
      <DayTitle {...{ date, week, level }} />
      <DayLimits date={date} week={week} limits={planning.value.limits} />
      <ul className={styles.slots}>
        {slots.map(({ slot, index }) => (
          <Slot key={slot.meal} {...{ slot, index, week, planning }} />
        ))}
      </ul>
    </Card>
  );
}

// The seven days of the week, with their meals. The days already past are of
// level 2 (LIS-01), unless the whole week is past: then it is all that is shown.
/**
 * The days of a week with their meals.
 * @param {{monday: string, planning: object, touring?: boolean}} props The
 *   Monday, the planning of the week and whether a tour keeps the folds open.
 */
export function Days({ monday, planning, touring }) {
  const { t } = useMenuTexts();
  const { week } = planning.value;
  const dates = weekDates(monday);
  const past = dates.filter((date) => date < today());
  const folded = past.length < dates.length ? past : [];
  const day = (date, level) => (
    <Day key={date} date={date} week={week} planning={planning} level={level} />
  );
  return (
    <div data-tour="menus-days">
      {folded.length > 0 && (
        <Fold
          title={t("menus.pastDays", { count: folded.length })}
          forceOpen={touring}
        >
          {folded.map((date) => day(date, 3))}
        </Fold>
      )}
      {dates
        .filter((date) => !folded.includes(date))
        .map((date) => day(date, 2))}
    </div>
  );
}
