import { useTranslation } from "react-i18next";

import { isMealDate, localDate, mondayOf } from "../../domain/menus/dates.js";
import { DayScreen } from "./DayScreen.jsx";
import { SlotScreen } from "./SlotScreen.jsx";
import { TimesScreen } from "./TimesScreen.jsx";
import { WeekListScreen } from "./WeekListScreen.jsx";
import { WeekScreen } from "./WeekScreen.jsx";

/**
 * The menus (2.2): a week, one of its meals or dates, its shopping list, or
 * the time limits of each day.
 * With no week in the address, the current one.
 * @param {{weeks: object|null, people: object|null, settings: object|null,
 *   recipes: object|null, ingredients: object|null, lists: object|null,
 *   items: object|null,
 *   route: {times: boolean, monday: string|null, slot: number|null,
 *   date: string|null, list: boolean}, tourEntry?: object,
 *   touring?: boolean}} props The repositories, null without storage, the
 *   screen to show, the entry of its tour and whether it runs.
 */
export function MenusPage({ route, tourEntry, touring, ...stores }) {
  const { t } = useTranslation();
  const { settings } = stores;
  if (Object.values(stores).some((store) => !store)) {
    return <h1>{t("menus.title")}</h1>;
  }
  if (route.times) {
    return <TimesScreen settings={settings} />;
  }
  // A date that is not one leads to the current week.
  const monday = mondayOf(
    isMealDate(route.monday) ? route.monday : localDate(),
  );
  const repositories = { ...stores, monday };
  if (route.slot !== null) {
    return (
      <SlotScreen
        key={`${monday}-${route.slot}`}
        {...repositories}
        index={route.slot}
        pick={route.pick}
      />
    );
  }
  if (route.list) {
    return <WeekListScreen key={`${monday}-list`} {...repositories} />;
  }
  if (route.date) {
    return <DayScreen key={route.date} {...repositories} date={route.date} />;
  }
  return (
    <WeekScreen
      key={monday}
      {...repositories}
      tourEntry={tourEntry ?? null}
      touring={touring}
    />
  );
}
