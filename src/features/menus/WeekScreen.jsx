import { hasMealsToPick } from "../../domain/menus/generated.js";
import { Button } from "../../ui/components/Button.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { Plus } from "../../ui/icons/index.js";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { CopyWeek } from "./CopyWeek.jsx";
import { FillButton, Generate, Generated } from "./Generate.jsx";
import { ListLink } from "./ListLink.jsx";
import { PlannedMeals } from "./PlannedMeals.jsx";
import { useGenerated } from "./useGenerated.js";
import { useMenuPlanning } from "./useMenuPlanning.js";
import { Days } from "./WeekDays.jsx";
import { TimesLink, WeekNav } from "./WeekNav.jsx";

// A week not prepared yet: to prepare it, or to copy another one (MEN-26).
function NoWeek({ weeks, settings, monday, planning }) {
  const { t } = useMenuTexts();
  const { value, run } = planning;
  const prepare = () =>
    run(() =>
      weeks.create(
        monday,
        value.everyone.filter((p) => p.kind === "member").map((p) => p.id),
      ),
    );
  return (
    <>
      <p>{t("menus.noWeek")}</p>
      <PlannedMeals planning={planning} settings={settings} />
      <CopyWeek planning={planning} weeks={weeks} monday={monday} />
      <TimesLink />
      <Dock>
        <Button variant="primary" wide icon={Plus} onClick={prepare}>
          {t("menus.prepare")}
        </Button>
      </Dock>
    </>
  );
}

// The other actions of a week, in one fold (LIS-03, P10): the meals
// planned, the times, the leftovers, another week, and the action that is not
// the main one.
function MoreActions({ planning, generated, props, missing }) {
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
        <Generate {...{ planning, weeks, generated }} withFill={!missing} />
        {missing && (
          <ListLink {...props} planning={planning} when="unchanged" />
        )}
      </div>
    </Fold>
  );
}

// A prepared week: what the last filling did, its days, the other actions,
// and its main action at the bottom: to pick the missing meals, then to make
// the shopping list (SIM-12).
function Week({ planning, generated, props }) {
  const missing = hasMealsToPick(planning.value.week.slots);
  const { monday, touring } = props;
  return (
    <>
      <Generated current={generated.current} onUndo={generated.undo} />
      {missing && <ListLink {...props} planning={planning} when="changed" />}
      <MoreActions {...{ planning, generated, props, missing }} />
      <Days monday={monday} planning={planning} touring={touring} />
      <Dock>
        {missing ? (
          <FillButton planning={planning} generated={generated} primary />
        ) : (
          <ListLink {...props} planning={planning} primary />
        )}
      </Dock>
    </>
  );
}

/**
 * A week of menus, from Monday (S09): 28 slots, each with its recipe or free
 * meal and its guests, and the time limits of each day (2.2). A week is
 * prepared when asked, with the members of the household at every meal, then
 * filled by the generation; locked slots stay as they are. A past week can
 * be copied instead, then checked again (MEN-26).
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
  const { value, error } = planning;
  return (
    <>
      {tourEntry}
      <h1>{t("menus.title")}</h1>
      <Lead>{t("menus.lead")}</Lead>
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
