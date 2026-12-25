import { useState } from "react";

import { hasMealsToPick } from "../../domain/menus/generated.js";
import { Dock } from "../../ui/components/Dock.jsx";
import { useMenuTexts } from "./useMenuTexts.js";
import { FirstMenus } from "./first/FirstMenus.jsx";
import { FillButton, Generated } from "./Generate.jsx";
import { ListAction } from "./ListAction.jsx";
import { NoWeek } from "./NoWeek.jsx";
import { PlannedMeals } from "./PlannedMeals.jsx";
import { RemoveMeals } from "./RemoveMeals.jsx";
import { useGenerated } from "./useGenerated.js";
import { useMenuPlanning } from "./useMenuPlanning.js";
import { useWeekList } from "./useWeekList.js";
import { Days } from "./WeekDays.jsx";
import { WeekNav } from "./WeekNav.jsx";
import { WeekOptions } from "./WeekOptions.jsx";
import { WeekTitle } from "./WeekTitle.jsx";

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

// A prepared week: what the last filling did, the meals planned, the missing
// ones to pick while the list is the main action, its days, and its main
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
      <PlannedMeals planning={planning} settings={props.settings} />
      {missing && listable && (
        <FillButton planning={planning} generated={generated} />
      )}
      <Days monday={monday} planning={planning} touring={touring} />
      <MainAction {...{ planning, generated, shopping, props, listable }} />
    </>
  );
}

// A week as it stands: its rarer actions, its title and arrows, then its days
// or the ways to prepare it.
function WeekView({ planning, generated, ready, props, onRemove }) {
  const { monday, tourEntry } = props;
  const { t, short } = useMenuTexts();
  const { value, error } = planning;
  return (
    <>
      {!ready && value?.week && (
        <WeekOptions
          {...{ planning, generated }}
          weeks={props.weeks}
          onRemove={onRemove}
        />
      )}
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

/**
 * A week of menus, from Monday (S09): 28 slots, each with its recipe or free
 * meal and its guests, and the time limits of each day (2.2). A week is
 * prepared when asked, with the members of the household at every meal, then
 * filled by the generation; locked slots stay as they are. A past week can
 * be copied instead, then checked again (MEN-26). While nobody is in the
 * household, two questions come first (A14). Several meals can be deleted at
 * once, on a screen that takes its place.
 * @param {{weeks: object, people: object, settings: object, recipes: object,
 *   ingredients: object, monday: string, tourEntry: object|null,
 *   touring?: boolean}} props The repositories, the Monday of the week, the
 *   entry of its tour and whether it runs, which keeps the folds open.
 */
export function WeekScreen(props) {
  const { t } = useMenuTexts();
  const planning = useMenuPlanning(props);
  const generated = useGenerated(planning, props.weeks);
  const [ready, setReady] = useState(false);
  const [removing, setRemoving] = useState(false);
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
  if (removing && value?.week) {
    return (
      <RemoveMeals
        planning={planning}
        onRemove={generated.remove}
        onClose={() => setRemoving(false)}
      />
    );
  }
  const view = { planning, generated, ready };
  return (
    <WeekView {...view} props={props} onRemove={() => setRemoving(true)} />
  );
}
