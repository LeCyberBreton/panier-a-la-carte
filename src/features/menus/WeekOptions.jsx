import { useState } from "react";

import { removableMeals } from "../../domain/menus/removeMeals.js";
import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { Clock, RefreshCw, Trash2 } from "../../ui/icons/index.js";
import { LeftoversWanted } from "./Generate.jsx";
import { useMenuTexts } from "./useMenuTexts.js";
import styles from "./Week.module.css";

// What the sheet holds; nothing to delete in a week without a dish.
function Options({ planning, weeks, onAnother, onRemove }) {
  const { t } = useMenuTexts();
  return (
    <>
      <Button
        wide
        icon={RefreshCw}
        disabled={planning.context === null}
        onClick={onAnother}
      >
        {t("menus.another")}
      </Button>
      <ButtonLink icon={Clock} href="#/menus/times">
        {t("menus.times")}
      </ButtonLink>
      {removableMeals(planning.value.week.slots).length > 0 && (
        <Button wide icon={Trash2} onClick={onRemove}>
          {t("menus.removeMeals")}
        </Button>
      )}
      <LeftoversWanted planning={planning} weeks={weeks} />
    </>
  );
}

/**
 * The rarer actions of a week, behind "⋯" (LIS-03, P10, A15): another week
 * (MEN-21), the times of each day, several meals to delete, and the meals of
 * leftovers (MEN-24).
 * @param {{planning: object, weeks: object, generated: object,
 *   onRemove: () => void}} props The planning of the week, the repository of
 *   the weeks, the last generation, and what opens the choice of the meals to
 *   delete.
 */
export function WeekOptions({ planning, weeks, generated, onRemove }) {
  const { t } = useMenuTexts();
  const [open, setOpen] = useState(false);
  const another = () => {
    setOpen(false);
    generated.generate({ another: true });
  };
  return (
    <>
      <IconAction
        kind="more"
        className={styles.more}
        label={t("menus.more")}
        aria-haspopup="dialog"
        data-tour="menus-more"
        onClick={() => setOpen(true)}
      />
      {open && (
        <BottomSheet
          closable
          title={t("menus.more")}
          onClose={() => setOpen(false)}
        >
          <Options {...{ planning, weeks, onRemove }} onAnother={another} />
        </BottomSheet>
      )}
    </>
  );
}
