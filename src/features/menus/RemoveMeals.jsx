import { useEffect, useState } from "react";

import { addDays } from "../../domain/menus/dates.js";
import { Button } from "../../ui/components/Button.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { IconAction } from "../../ui/components/IconAction.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { Trash2 } from "../../ui/icons/index.js";
import { useOnce } from "../../ui/useOnce.js";
import { ConfirmRemoval } from "./ConfirmRemoval.jsx";
import styles from "./RemoveMeals.module.css";
import { RemoveTicks } from "./RemoveTicks.jsx";
import { useMealTicks } from "./useMealTicks.js";
import { useMenuTexts } from "./useMenuTexts.js";

// The week and this screen take each other's place: each starts at its top.
function useTopOfPage() {
  useEffect(() => {
    window.scrollTo?.(0, 0);
    return () => window.scrollTo?.(0, 0);
  }, []);
}

// The week the meals are deleted from, and the way back to it.
function Heading({ monday, onClose }) {
  const { t, range } = useMenuTexts();
  return (
    <>
      <div className={styles.head}>
        <h1>{t("menus.removeMeals")}</h1>
        <IconAction kind="close" label={t("ui.close")} onClick={onClose} />
      </div>
      <p>{range(monday, addDays(monday, 6))}</p>
      <Lead>{t("menus.removeHelp")}</Lead>
    </>
  );
}

/**
 * Deletes several meals of the week on show at once: they are ticked, then
 * confirmed. It takes the place of the week meanwhile, without its arrows, and
 * keeps the swipes, so that no gesture loses the ticks.
 * @param {{planning: object, onRemove: (places: number[]) => Promise<void>,
 *   onClose: () => void}} props The planning of the week, what deletes the
 *   meals, and the way back to the week.
 */
export function RemoveMeals({ planning, onRemove, onClose }) {
  const { t } = useMenuTexts();
  const { week } = planning.value;
  const ticks = useMealTicks(week.slots);
  const [asking, setAsking] = useState(false);
  useTopOfPage();
  const confirm = useOnce(async () => {
    await onRemove(ticks.ticked);
    onClose();
  });
  const count = ticks.ticked.length;
  return (
    <div data-no-swipe>
      <Heading monday={week.startDate} onClose={onClose} />
      <RemoveTicks planning={planning} ticks={ticks} />
      <Dock>
        <Button
          variant="danger"
          wide
          className={styles.ground}
          icon={Trash2}
          disabled={count === 0}
          onClick={() => setAsking(true)}
        >
          {t(count ? "menus.removeCount" : "menus.removeTicked", { count })}
        </Button>
      </Dock>
      {asking && (
        <ConfirmRemoval
          slots={week.slots}
          ticked={ticks.ticked}
          onConfirm={confirm}
          onClose={() => setAsking(false)}
        />
      )}
    </div>
  );
}
