import { useId } from "react";

import { Icon } from "../../ui/Icon.jsx";
import { ChevronRight, Plus, TriangleAlert } from "../../ui/icons/index.js";
import { MEAL_ICONS } from "./mealIcons.js";
import { useMenuTexts } from "./useMenuTexts.js";
import { useSlotLine } from "./useSlotLine.js";
import styles from "./Week.module.css";

// What to know about the dish, only when there is something: in words with a
// drawing, never the colour alone (SIM-19, ACC-03).
function Notes({ notes, toCheck }) {
  const { t } = useMenuTexts();
  return (
    <>
      {notes.length > 0 && (
        <span className={styles.notes}>{notes.join(" · ")}</span>
      )}
      {toCheck.length > 0 && (
        <span className={styles.toCheck}>
          <Icon glyph={TriangleAlert} />
          <span>{t("menus.checkFor", { names: toCheck.join(", ") })}</span>
        </span>
      )}
    </>
  );
}

/**
 * A meal of the week on one line, which leads to it (ACC-01, A15): when, and
 * the dish, or "Choose a dish".
 * @param {{slot: object, index: number, week: object, planning: object}}
 *   props The slot, its place in the week, the week and its planning.
 */
export function SlotLine({ slot, index, week, planning }) {
  const { t, day, meal, mealShort } = useMenuTexts();
  const id = useId();
  const line = useSlotLine({ slot, week, planning });
  const { dish, courses, none, notes, toCheck } = line;
  const tone = [styles.dish, !dish && styles.empty, none && styles.none];
  return (
    <li>
      <a
        className={styles.meal}
        href={`#/menus/${week.startDate}/${index}`}
        aria-label={t("menus.openSlot", {
          meal: meal(slot.meal),
          day: day(slot.date),
        })}
        aria-describedby={id}
      >
        <span className={styles.when}>
          <Icon glyph={MEAL_ICONS[slot.meal]} />
          <span>{mealShort(slot.meal)}</span>
        </span>
        <span id={id} className={tone.filter(Boolean).join(" ")}>
          <span>{dish ?? t("menus.chooseDish")}</span>
          {courses && <span className={styles.notes}>{courses}</span>}
          <Notes notes={notes} toCheck={toCheck} />
        </span>
        <Icon glyph={dish ? ChevronRight : Plus} />
      </a>
    </li>
  );
}
