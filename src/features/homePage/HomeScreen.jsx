import { useState } from "react";
import { useTranslation } from "react-i18next";

import { addDays } from "../../domain/menus/dates.js";
import { today } from "../../domain/menus/today.js";
import { chosenMeals, stageOf } from "../../domain/menus/weekStage.js";
import { splitByPurchase } from "../../domain/shopping/purchase.js";
import { ButtonLink } from "../../ui/components/Button.jsx";
import { CalendarDays } from "../../ui/icons/index.js";
import { useMenuPlanning } from "../menus/useMenuPlanning.js";
import { useWeekList } from "../menus/useWeekList.js";
import { TripDone } from "../shopping/TripDone.jsx";
import { Cooked } from "./Cooked.jsx";
import { FreeList } from "./FreeList.jsx";
import styles from "./Home.module.css";
import { HomeTitle } from "./HomeTitle.jsx";
import { Tonight } from "./Tonight.jsx";
import { useHomeWeek } from "./useHomeWeek.js";
import { WeekSteps } from "./WeekSteps.jsx";

// The shopping of the week is over: told from its list, so that it still
// shows when the application is opened again.
function doneOf({ list, listed }) {
  const count = splitByPurchase(listed).taken.length;
  return {
    ...{ listId: list.id, storeId: null, count },
    ...{ created: null, checkout: null, verdict: null },
  };
}

// The trip that has just ended, on the day it did.
const justDone = ({ done }) => (done?.day === today() ? done : null);

// "Shopping done!", with the way back only right after the trip.
function Done({ trip, week, shopping, run }) {
  const { setDone } = trip;
  const last = justDone(trip);
  const done = last ?? week;
  const undo = async () => {
    if (await run(last.undo)) {
      setDone(null);
    }
  };
  return (
    done && (
      <div className={styles.over}>
        <TripDone
          key={done.listId}
          {...{ done, shopping }}
          onUndo={last ? undo : null}
        />
      </div>
    )
  );
}

// The step the week is at, or null until everything is read.
function readStage({ planning, shopping }) {
  const { value } = planning;
  if (!value || !shopping.value || (value.week && !shopping.items)) {
    return null;
  }
  const meals = chosenMeals(value.week?.slots);
  const { list } = shopping.value;
  const stage = stageOf({ meals, needs: shopping.items?.length ?? 0, list });
  return { meals, stage };
}

function Week({ monday, repositories, trip, stores }) {
  const { t } = useTranslation();
  const planning = useMenuPlanning({ ...repositories, monday });
  const shopping = useWeekList({ planning, ...repositories });
  const error = planning.error ?? shopping.error;
  const read = readStage({ planning, shopping });
  if (!read) {
    return error && <p role="alert">{t(`shopping.error.${error}`)}</p>;
  }
  const { stage, meals } = read;
  const over = stage === "done" || stage === "nothing";
  const week = planning.value.week;
  return (
    <>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      <Done
        trip={trip}
        week={stage === "done" ? doneOf(shopping.value) : null}
        shopping={stores}
        run={shopping.run}
      />
      {stage !== "done" && (
        <WeekSteps
          {...{ stage, meals, monday, week, shopping, repositories }}
        />
      )}
      <Tonight {...repositories} recipeOf={planning.recipeOf} />
      {over && (
        <ButtonLink icon={CalendarDays} href={`#/menus/${addDays(monday, 7)}`}>
          {t("home.nextMenus")}
        </ButtonLink>
      )}
    </>
  );
}

/**
 * The home page (A13): the week in three steps, menus, list, shopping, with
 * one button for the next; then tonight's dinner, and a list without menus.
 * @param {{repositories: object, shopping: object, trip: {done: object|null,
 *   setDone: (done: object|null) => void, cooked: object|null,
 *   setCooked: (cooked: object|null) => void},
 *   tourEntry: import("react").ReactNode}} props The repositories of the
 *   menus, those of the shopping, the trip that has just ended if any, the
 *   dish just chosen for tonight, and the entry of the tour.
 */
export function HomeScreen({ repositories, shopping, trip, tourEntry }) {
  const { t } = useTranslation();
  const { monday, ahead, error } = useHomeWeek(repositories);
  const [failed, setFailed] = useState(false);
  const { cooked, setCooked } = trip;
  return (
    <>
      {tourEntry}
      <HomeTitle monday={monday} ahead={ahead} />
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {failed && <p role="alert">{t("shopping.error.save")}</p>}
      <Cooked {...{ cooked, setCooked }} onFailed={() => setFailed(true)} />
      {/* Read again once the dinner is taken back. */}
      {monday && (
        <Week
          key={`${monday}|${Boolean(cooked)}`}
          {...{ monday, repositories, trip }}
          stores={shopping}
        />
      )}
      <FreeList shopping={shopping} />
    </>
  );
}
