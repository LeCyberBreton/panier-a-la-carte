import { useState } from "react";

import { hasMealsToPick } from "../../domain/menus/generated.js";
import { Dock } from "../../ui/components/Dock.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { FirstMenus } from "./first/FirstMenus.jsx";
import { FillButton, Generate, Generated } from "./Generate.jsx";
import { ListAction } from "./ListAction.jsx";
import { NoWeek } from "./NoWeek.jsx";
import { PlannedMeals } from "./PlannedMeals.jsx";
import { useGenerated } from "./useGenerated.js";
import { useMenuPlanning } from "./useMenuPlanning.js";
import { useWeekList } from "./useWeekList.js";
import { Days } from "./WeekDays.jsx";
import { TimesLink, WeekNav } from "./WeekNav.jsx";
import { WeekTitle } from "./WeekTitle.jsx";

// The other actions of a week, in one fold (LIS-03, P10): the meals
// planned, the times, the leftovers, another week, and the action that is not
// the main one.
function MoreActions({ planning, generated, props, withFill }) {
  const { t } = useMenuTexts();
  const { weeks, settings, touring } = props;
  return (
    <Fold
      title={t("menus.more")}
      summary={t("menus.moreSummary")}
      level={2}
      forceOpen={touring}
      remember="menus.more"
    >
      <div className={styles.more}>
        <PlannedMeals planning={planning} settings={settings} />
        <TimesLink />
        <Generate {...{ planning, weeks, generated }} withFill={withFill} />
      </div>
    </Fold>
  );
}

// The main action of a week, always in sight (SIM-12): the shopping list as
// soon as a dish to come needs something, else to pick the meals.
function MainAction({ planning, generated, shopping, props, listable }) {
  if (!shopping.items) {
    return null;
  }
  return (
    <Dock>
      <div data-tour="menus-list">
        {listable ? (
          <ListAction
            week={planning.value.week}
            shopping={shopping}
            repositories={props}
          />
        ) : (
          <FillButton planning={planning} generated={generated} primary />
        )}
      </div>
    </Dock>
  );
}

// A prepared week: what the last filling did, the missing meals to pick while
// the list is the main action, the other actions, its days, and its main
// action at the bottom.
function Week({ planning, generated, props }) {
  const { t } = useMenuTexts();
  const shopping = useWeekList({ planning, ...props });
  const missing = hasMealsToPick(planning.value.week.slots);
  const listable = Boolean(shopping.value?.list || shopping.items?.length);
  const { monday, touring } = props;
  return (
    <>
      {shopping.error && (
        <p role="alert">{t(`shopping.error.${shopping.error}`)}</p>
      )}
      <Generated current={generated.current} onUndo={generated.undo} />
      {missing && listable && (
        <FillButton planning={planning} generated={generated} />
      )}
      <MoreActions {...{ planning, generated, props }} withFill={!missing} />
      <Days monday={monday} planning={planning} touring={touring} />
      <MainAction {...{ planning, generated, shopping, props, listable }} />
    </>
  );
}

/**
 * A week of menus, from Monday (S09): 28 slots, each with its recipe or free
 * meal and its guests, and the time limits of each day (2.2). A week is
 * prepared when asked, with the members of the household at every meal, then
 * filled by the generation; locked slots stay as they are. A past week can
 * be copied instead, then checked again (MEN-26). While nobody is in the
 * household, two questions come first (A14).
 * @param {{weeks: object, people: object, settings: object, recipes: object,
 *   ingredients: object, monday: string, tourEntry: object|null,
 *   touring?: boolean}} props The repositories, the Monday of the week, the
 *   entry of its tour and whether it runs, which keeps the folds open.
 */
export function WeekScreen(props) {
  const { monday, tourEntry } = props;
  const { t, short } = useMenuTexts();
  const planning = useMenuPlanning(props);
  const generated = useGenerated(planning, props.weeks);
  const [ready, setReady] = useState(false);
  const { value, error } = planning;
  if (value?.everyone.length === 0) {
    return (
      <>
        <FirstMenus
          {...props}
          planning={planning}
          onReady={() => setReady(true)}
        />
        {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      </>
    );
  }
  return (
    <>
      {!ready && tourEntry}
      <WeekTitle planning={planning} ready={ready} />
      <WeekNav monday={monday} />
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {value && !value.week && <NoWeek {...props} planning={planning} />}
      {value?.week?.copiedFrom && (
        <p role="status">
          {t("menus.weekCopied", { date: short(value.week.copiedFrom) })}
        </p>
      )}
      {value?.week && (
        <Week planning={planning} generated={generated} props={props} />
      )}
    </>
  );
}
