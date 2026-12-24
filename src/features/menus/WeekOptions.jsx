import { useState } from "react";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { Clock, RefreshCw } from "../../ui/icons/index.js";
import { LeftoversWanted } from "./Generate.jsx";
import { useMenuTexts } from "./useMenuTexts.js";
import styles from "./Week.module.css";

/**
 * The rarer actions of a week, behind "⋯" (LIS-03, P10, A15): another week
 * (MEN-21), the times of each day, and the meals of leftovers (MEN-24).
 * @param {{planning: object, weeks: object, generated: object}} props The
 *   planning of the week, the repository of the weeks and the last generation.
 */
export function WeekOptions({ planning, weeks, generated }) {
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
          <Button
            wide
            icon={RefreshCw}
            disabled={planning.context === null}
            onClick={another}
          >
            {t("menus.another")}
          </Button>
          <ButtonLink icon={Clock} href="#/menus/times">
            {t("menus.times")}
          </ButtonLink>
          <LeftoversWanted planning={planning} weeks={weeks} />
        </BottomSheet>
      )}
    </>
  );
}
