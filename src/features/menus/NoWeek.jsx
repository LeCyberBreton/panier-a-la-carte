import { Button } from "../../ui/components/Button.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Plus } from "../../ui/icons/index.js";
import { CopyWeek } from "./CopyWeek.jsx";
import { PlannedMeals } from "./PlannedMeals.jsx";
import { useMenuTexts } from "./useMenuTexts.js";
import { TimesLink } from "./WeekNav.jsx";

/**
 * A week not prepared yet: to prepare it, or to copy another one (MEN-26).
 * @param {{weeks: object, settings: object, monday: string,
 *   planning: object}} props The repositories, the Monday of the week and its
 *   planning.
 */
export function NoWeek({ weeks, settings, monday, planning }) {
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
