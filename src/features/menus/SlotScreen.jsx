import { slotLimits } from "../../domain/menus/limits.js";
import { changeShown } from "../../domain/menus/plannedMeals.js";
import { Button } from "../../ui/components/Button.jsx";
import { TextCriterion, TickGroup } from "../household/CriteriaFields.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { ForcedLimits } from "./LimitFields.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { SlotExtras } from "./SlotExtras.jsx";
import { SlotLeftovers } from "./SlotLeftovers.jsx";
import { SlotRecipe } from "./SlotRecipe.jsx";
import { useMenuPlanning } from "./useMenuPlanning.js";

function Tick({ label, checked, onChange }) {
  return (
    <label className={styles.tick}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      {label}
    </label>
  );
}

// Who eats, whether it is a picnic, whether there is a meal, a free meal.
function SlotFields({ slot, everyone, set }) {
  const { t } = useMenuTexts();
  const name = (id) => everyone.find((person) => person.id === id)?.name;
  return (
    <>
      <TickGroup
        legend={t("menus.guestsLegend")}
        codes={everyone.map((person) => person.id)}
        chosen={slot.guests}
        label={name}
        onChange={(change) =>
          set((saved) => ({ guests: change(saved.guests) }))
        }
      />
      {everyone.length === 0 && <p>{t("menus.nobody")}</p>}
      <Tick
        label={t("menus.picnicLabel")}
        checked={slot.picnic}
        onChange={() => set({ picnic: !slot.picnic })}
      />
      <Tick
        label={t("menus.noMealLabel")}
        checked={slot.state === "noMeal"}
        onChange={() =>
          set({ state: slot.state === "noMeal" ? "toFill" : "noMeal" })
        }
      />
      <TextCriterion
        label={t("menus.freeText")}
        value={slot.freeText}
        onChange={(freeText) => set({ freeText })}
      />
    </>
  );
}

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

// What a planned meal holds, and all that can be changed about it.
function PlannedSlot({ planning, index, set, pick }) {
  const { t } = useMenuTexts();
  const { value } = planning;
  const slot = value.week.slots[index];
  return (
    <>
      <SlotRecipe {...{ planning, index, set, pick }} />
      <SlotLeftovers planning={planning} index={index} set={set} />
      <SlotExtras slot={slot} byId={planning.context?.byId} set={set} />
      <SlotFields slot={slot} everyone={value.everyone} set={set} />
      <ForcedLimits
        legend={t("menus.slotLimits")}
        forced={slot.limits ?? null}
        applied={slotLimits(value.limits, value.week, slot)}
        onChange={(change) =>
          set((saved) => ({ limits: change(saved.limits ?? null) }))
        }
      />
    </>
  );
}

/**
 * One meal of a week: its guests, picnic or not (MEN-10), no meal, or a free
 * meal typed in words outside the recipes (MEN-27), its own time limits
 * (MEN-05), its leftovers (MEN-24), its complements (M2). Each change is kept at once.
 * @param {{weeks: object, people: object, settings: object, recipes: object,
 *   ingredients: object, monday: string, index: number,
 *   pick?: string|null}} props The
 *   repositories, the week and the slot.
 */
export function SlotScreen(props) {
  const { weeks, settings, monday, index } = props;
  const { t, day, meal } = useMenuTexts();
  const planning = useMenuPlanning(props);
  const { value, error, run } = planning;
  const slot = value?.week?.slots[index];
  const set = (changes) =>
    run(() => weeks.setSlot(value.week.id, index, changeShown(slot, changes)));
  const planned = slot && value.planned.includes(slot.meal);
  return (
    <>
      <BackLink href={`#/menus/${monday}`}>{t("menus.backToWeek")}</BackLink>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {value && !slot && <h1>{t("menus.slotNotFound")}</h1>}
      {slot && (
        <>
          <h1>
            {t("menus.slotTitle", {
              meal: meal(slot.meal),
              day: day(slot.date),
            })}
          </h1>
          {!planned && (
            <NotPlanned
              onPlan={() => run(() => settings.setMealPlanned(slot.meal, true))}
            />
          )}
        </>
      )}
      {planned && (
        <PlannedSlot {...{ planning, index, set }} pick={props.pick} />
      )}
    </>
  );
}
