import { dateLimits, dateSettings } from "../../domain/menus/limits.js";
import { weekDates } from "../../domain/menus/dates.js";
import { today } from "../../domain/menus/today.js";
import { Card } from "../../ui/components/Card.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import { SlotLine } from "./SlotLine.jsx";
import { useMenuTexts } from "./useMenuTexts.js";
import styles from "./Week.module.css";

// What a date holds of its own, when it differs from its day: a free day, or
// times forced for it (MEN-04, MEN-05), and the way to them. Otherwise nothing
// is said here: they are reached from a meal of the day (A15).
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
  return (
    <a className={styles.limits} href={`#/menus/${week.startDate}/${date}`}>
      {parts.filter(Boolean).join(" · ")}
    </a>
  );
}

function Day({ date, week, planning, level = 2 }) {
  const { day, weekday, number } = useMenuTexts();
  const Heading = `h${level}`;
  const slots = week.slots
    .map((slot, index) => ({ slot, index }))
    .filter(({ slot }) => slot.date === date)
    .filter(({ slot }) => planning.value.planned.includes(slot.meal));
  return (
    <Card as="section" className={styles.day} aria-label={day(date)}>
      <Heading>
        {weekday(date)} {number(date)}
      </Heading>
      <DayLimits date={date} week={week} limits={planning.value.limits} />
      <ul className={styles.slots}>
        {slots.map(({ slot, index }) => (
          <SlotLine key={slot.meal} {...{ slot, index, week, planning }} />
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
