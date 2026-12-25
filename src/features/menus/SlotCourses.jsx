import { useId } from "react";

import {
  COURSES,
  courseChoices,
  courseExtra,
  takesCourses,
} from "../../domain/menus/courses.js";
import { ButtonLink } from "../../ui/components/Button.jsx";
import { SlidersHorizontal } from "../../ui/icons/index.js";
import styles from "./Menus.module.css";
import { useExtraName } from "./SlotExtras.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

// The extras of a slot with another cheese or dessert, or without: the one
// taken out is kept, unticked.
const changed = (extras, kind, made) =>
  made
    ? [...extras.filter((extra) => extra.kind !== kind), made]
    : extras.map((extra) =>
        extra.kind === kind ? { ...extra, off: true } : extra,
      );

function Course({ kind, slot, context, set }) {
  const { t } = useMenuTexts();
  const id = useId();
  const name = useExtraName(context.byId);
  const current = (slot.extras ?? []).find(
    (extra) => extra.kind === kind && !extra.off,
  );
  const foods = courseChoices(kind, slot, context).map((entry) =>
    courseExtra(kind, entry, context.nutrition),
  );
  const same = (extra) => extra.ingredientId === current?.ingredientId;
  const offered = current && !foods.some(same) ? [current, ...foods] : foods;
  if (offered.length === 0) {
    return null;
  }
  const choose = (chosen) => {
    const made = offered.find((extra) => extra.ingredientId === chosen);
    set((saved) => ({ extras: changed(saved.extras ?? [], kind, made) }));
  };
  return (
    <div>
      <label htmlFor={id}>{t(`menus.course.${kind}`)}</label>
      <select
        id={id}
        className={styles.field}
        value={current?.ingredientId ?? ""}
        onChange={(event) => choose(event.target.value)}
      >
        <option value="">{t("menus.course.none")}</option>
        {offered.map((extra) => (
          <option key={extra.ingredientId} value={extra.ingredientId}>
            {name(extra)}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * The cheese and the dessert of a lunch or a dinner, each to change or to
 * take out (MEN-34), and the way to the cheeses wanted. Only those that suit the guests are offered.
 * @param {{week: object, index: number, context: object|null,
 *   set: (changes: object) => void}} props The week, the meal, what the
 *   generation needs and how to change the meal.
 */
export function SlotCourses({ week, index, context, set }) {
  const { t } = useMenuTexts();
  if (!context || !takesCourses(week.slots, index)) {
    return null;
  }
  const slot = week.slots[index];
  return (
    <>
      {COURSES.map((kind) => (
        <Course key={kind} {...{ kind, slot, context, set }} />
      ))}
      <ButtonLink icon={SlidersHorizontal} href="#/household/settings">
        {t("menus.course.settings")}
      </ButtonLink>
    </>
  );
}
