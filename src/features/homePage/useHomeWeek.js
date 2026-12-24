import { useCallback } from "react";

import { addDays, mondayOf } from "../../domain/menus/dates.js";
import { plannedSlots } from "../../domain/menus/plannedMeals.js";
import { today } from "../../domain/menus/today.js";
import { chosenMeals, looksAhead } from "../../domain/menus/weekStage.js";
import { useResource } from "../shopping/useResource.js";

/**
 * The week the home page looks at: this one, or the one after once its menus
 * have begun and nothing of this week is left to buy (A13).
 * @param {{weeks: object, lists: object, settings: object}} repositories
 * @returns {{monday: string|null, ahead: boolean, error: string|null}} Its
 *   Monday, null until it is known, and whether it is the week after.
 */
export function useHomeWeek({ weeks, lists, settings }) {
  const load = useCallback(async () => {
    const monday = mondayOf(today());
    const [week, next, planned] = await Promise.all([
      weeks.forMonday(monday),
      weeks.forMonday(addDays(monday, 7)),
      settings.getPlannedMeals(),
    ]);
    const list = week ? await lists.ofWeek(week.id) : null;
    const slots = next ? plannedSlots(next.slots, planned) : null;
    const ahead = looksAhead({ nextMeals: chosenMeals(slots), list });
    return { ahead, monday: ahead ? addDays(monday, 7) : monday };
  }, [weeks, lists, settings]);
  const { value, error } = useResource(load);
  return { monday: value?.monday ?? null, ahead: value?.ahead ?? false, error };
}
