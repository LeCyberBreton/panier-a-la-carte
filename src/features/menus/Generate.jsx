import { useId } from "react";

import { MAX_LEFTOVERS } from "../../domain/menus/leftovers.js";
import { Button } from "../../ui/components/Button.jsx";
import { Notice } from "../../ui/components/Notice.jsx";
import { Sparkles } from "../../ui/icons/index.js";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";

const COUNTS = Array.from({ length: MAX_LEFTOVERS + 1 }, (_v, n) => n);

/**
 * How many meals of leftovers the generation proposes (MEN-24).
 * @param {{planning: object, weeks: object}} props The planning of the week
 *   and the repository of the weeks.
 */
export function LeftoversWanted({ planning, weeks }) {
  const { t } = useMenuTexts();
  const id = useId();
  const { week } = planning.value;
  const set = (value) =>
    planning.run(() => weeks.setLeftoversWanted(week.id, value));
  return (
    <div>
      <label htmlFor={id}>{t("menus.leftoversWanted")}</label>
      <select
        id={id}
        className={styles.field}
        value={week.leftoversWanted ?? 0}
        onChange={(event) => set(Number(event.target.value))}
      >
        {COUNTS.map((count) => (
          <option key={count} value={count}>
            {count}
          </option>
        ))}
      </select>
      <p>{t("menus.leftoversWantedHelp")}</p>
    </div>
  );
}

/**
 * Tells how many meals were proposed, or deleted, with a way back (ERG-03).
 * @param {{current: {changed: number, removed?: boolean}|null,
 *   onUndo: () => void}} props The last change, and how to undo it.
 */
export function Generated({ current, onUndo }) {
  const { t } = useMenuTexts();
  if (current?.changed === 0) {
    return (
      <div role="status">
        <Notice>{t("menus.generatedNone")}</Notice>
      </div>
    );
  }
  const said = current?.removed ? "menus.removed" : "menus.generated";
  return (
    <UndoNotice
      message={current && t(said, { count: current.changed })}
      action={t("menus.undo")}
      onUndo={onUndo}
    />
  );
}

/**
 * "Pick the missing meals" (MEN-20): the main action of a week while there is
 * nothing to buy, else a button above its days.
 * @param {{planning: object, generated: object, primary?: boolean}} props
 *   The planning of the week, its last generation, and whether it is the
 *   main action.
 */
export function FillButton({ planning, generated, primary = false }) {
  const { t } = useMenuTexts();
  return (
    <Button
      variant={primary ? "primary" : "secondary"}
      wide
      icon={Sparkles}
      disabled={planning.context === null}
      onClick={() => generated.generate({ onlyEmpty: true })}
    >
      {t("menus.fillEmpty")}
    </Button>
  );
}
