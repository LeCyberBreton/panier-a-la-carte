import { useTranslation } from "react-i18next";

import { hasChanges } from "../../domain/menus/listUpdate.js";
import { ButtonLink } from "../../ui/components/Button.jsx";
import { Card } from "../../ui/components/Card.jsx";
import { CalendarDays } from "../../ui/icons/index.js";
import { ListAction } from "../menus/ListAction.jsx";
import { StartLink } from "../shopping/StartLink.jsx";
import styles from "./Home.module.css";
import { Step } from "./Step.jsx";

// First the menus: how many meals are chosen, or the button to choose them.
function Menus({ monday, meals, now }) {
  const { t } = useTranslation();
  const href = `#/menus/${monday}`;
  if (now) {
    return (
      <Step number={1} name={t("home.menus")} state="now">
        <ButtonLink variant="primary" icon={CalendarDays} href={href}>
          {t("home.chooseMenus")}
        </ButtonLink>
      </Step>
    );
  }
  return (
    <Step
      number={1}
      name={t("home.menus")}
      state="done"
      detail={t("home.meals", { count: meals })}
      link={{ href, text: t("home.see"), label: t("home.seeMenus") }}
    />
  );
}

// The list made: what it holds, and the way to it, or to what changed in the
// menus since. What is crossed out by hand also counts as a change: it is
// offered, never in the way of the shopping.
function MadeList({ monday, shopping }) {
  const { t } = useTranslation();
  const { list, listed } = shopping.value;
  const changed = hasChanges(shopping.plan);
  const link = changed
    ? {
        href: `#/menus/${monday}/list`,
        text: t("home.update"),
        label: t("home.updateList"),
      }
    : {
        href: `#/shopping/${list.id}`,
        text: t("home.see"),
        label: t("home.seeList"),
      };
  return (
    <Step
      number={2}
      name={t("home.list")}
      state="done"
      detail={t("shopping.count", { count: listed.length })}
      link={link}
    />
  );
}

// Then the list: made, to make in one tap (MEN-30), or waiting.
function List({ stage, week, monday, shopping, repositories }) {
  const { t } = useTranslation();
  if (stage === "trip") {
    return <MadeList monday={monday} shopping={shopping} />;
  }
  if (stage === "list") {
    return (
      <Step number={2} name={t("home.list")} state="now">
        <ListAction {...{ week, shopping, repositories }} />
      </Step>
    );
  }
  const detail = stage === "nothing" ? t("home.nothingToBuy") : null;
  return (
    <Step number={2} name={t("home.list")} state="later" detail={detail} />
  );
}

// Last, the shopping: the way to the store, once there is a list.
function Trip({ stage, shopping }) {
  const { t } = useTranslation();
  if (stage !== "trip") {
    const detail = stage === "list" ? t("home.afterList") : null;
    return (
      <Step number={3} name={t("home.trip")} state="later" detail={detail} />
    );
  }
  const { list, listed } = shopping.value;
  return (
    <Step number={3} name={t("home.trip")} state="now">
      {listed.length > 0 && <StartLink listId={list.id} />}
    </Step>
  );
}

/**
 * The week in three steps, menus, list, shopping, where only the next one has
 * a button (A13).
 * @param {{stage: string, meals: number, monday: string, week: object|null,
 *   shopping: object, repositories: object}} props The step the week is at,
 *   the meals chosen, its Monday, the week if it is prepared, what
 *   useWeekList gives, and the repositories.
 */
export function WeekSteps(props) {
  const { stage, meals, monday } = props;
  return (
    <Card as="ol" className={styles.steps} data-tour="home-steps">
      <Menus monday={monday} meals={meals} now={stage === "menus"} />
      <List {...props} />
      <Trip {...props} />
    </Card>
  );
}
