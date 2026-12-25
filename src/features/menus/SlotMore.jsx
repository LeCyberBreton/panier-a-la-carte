import { slotLimits } from "../../domain/menus/limits.js";
import { ButtonLink } from "../../ui/components/Button.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import { Clock } from "../../ui/icons/index.js";
import { TextCriterion } from "../household/CriteriaFields.jsx";
import { ForcedLimits } from "./LimitFields.jsx";
import styles from "./Menus.module.css";
import { RecipePicker } from "./RecipePicker.jsx";
import slotStyles from "./Slot.module.css";
import { SlotCourses } from "./SlotCourses.jsx";
import { SlotExtras } from "./SlotExtras.jsx";
import { SlotLeftovers } from "./SlotLeftovers.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

function Tick({ label, checked, onChange }) {
  return (
    <label className={styles.tick}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      {label}
    </label>
  );
}

// To keep the dish from the generation (MEN-21): for a recipe only.
function Keep({ slot, set }) {
  const { t } = useMenuTexts();
  const kept = slot.state === "locked";
  return slot.recipeId && !slot.leftovers && !slot.freeText ? (
    <Tick
      label={t("menus.lock")}
      checked={kept}
      onChange={() => set({ state: kept ? "proposed" : "locked" })}
    />
  ) : null;
}

// The times of this meal (MEN-05), and the way to those of its day (MEN-04).
function Times({ slot, value, set }) {
  const { t } = useMenuTexts();
  const { week } = value;
  return (
    <>
      <ForcedLimits
        legend={t("menus.slotLimits")}
        forced={slot.limits ?? null}
        applied={slotLimits(value.limits, week, slot)}
        onChange={(change) =>
          set((saved) => ({ limits: change(saved.limits ?? null) }))
        }
      />
      <ButtonLink icon={Clock} href={`#/menus/${week.startDate}/${slot.date}`}>
        {t("menus.dayTimes")}
      </ButtonLink>
    </>
  );
}

/**
 * All that is rarer about a meal, folded (LIS-01, A15): another dish chosen by
 * hand, a dish kept, a picnic (MEN-10), a free meal typed in words (MEN-27),
 * leftovers (MEN-24), its cheese and dessert (MEN-34), complements (M2) and times of its own (MEN-05).
 * @param {{planning: object, index: number, set: (changes: object) => void,
 *   picking?: boolean}} props The planning of the week, the slot, how to
 *   change it, and whether the choice by hand is already on the screen.
 */
export function SlotMore({ planning, index, set, picking }) {
  const { t } = useMenuTexts();
  const { value, context } = planning;
  const { week } = value;
  const slot = week.slots[index];
  const byHand = context && !picking && !slot.freeText && !slot.leftovers;
  return (
    <Fold
      title={t("menus.moreChoices")}
      summary={t("menus.moreChoicesSummary")}
    >
      <div className={slotStyles.rare}>
        {" "}
        {byHand && <RecipePicker {...{ week, index, context, set }} />}
        <Keep slot={slot} set={set} />
        <Tick
          label={t("menus.picnicLabel")}
          checked={slot.picnic}
          onChange={() => set({ picnic: !slot.picnic })}
        />
        <div>
          <TextCriterion
            key={slot.freeText}
            label={t("menus.freeText")}
            value={slot.freeText}
            onChange={(freeText) => set({ freeText })}
          />
        </div>
        <SlotLeftovers slots={week.slots} index={index} set={set} />
        <SlotCourses {...{ week, index, context, set }} />
        <SlotExtras slot={slot} byId={context?.byId} set={set} />
        <Times slot={slot} value={value} set={set} />
      </div>{" "}
    </Fold>
  );
}
