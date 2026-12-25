import { useCallback } from "react";

import { plannedSlots } from "../../domain/menus/plannedMeals.js";
import { useResource } from "../shopping/useResource.js";

/**
 * The week that starts on a Monday, the people of the household, the time
 * limits of each day, the meals planned and the budget, read together and
 * again after each change; for a week not prepared, the weeks before it, to
 * copy (MEN-26). The slots of `week` are those of the meals planned (MEN-32);
 * `savedSlots` are the slots as saved.
 * @param {{weeks: object, people: object, settings: object,
 *   monday: string}} props The repositories and the Monday.
 * @returns {object} As useResource: value {week, savedSlots, planned,
 *   everyone, eaters, limits, budget, landmarks, cheese, past}, run…
 */
export function useWeek({ weeks, people, settings, monday }) {
  const load = useCallback(async () => {
    const [saved, everyone, limits, planned, budget, landmarks, cheese, told] =
      await Promise.all([
        weeks.forMonday(monday),
        people.all(),
        settings.getDayLimits(),
        settings.getPlannedMeals(),
        settings.getHouseholdBudget(),
        // The signs of the foods to watch go with the landmarks (J10).
        settings.getLandmarks?.() ?? true,
        settings.getCheese?.(),
        // How many eat, when nobody is in the household yet (DIS-06).
        settings.getFridgePeople?.(),
      ]);
    const past = saved ? [] : await weeks.before(monday);
    const savedSlots = saved?.slots;
    const week = saved && {
      ...saved,
      slots: plannedSlots(savedSlots, planned),
    };
    const read = { everyone, limits, planned, budget, landmarks, cheese, past };
    return { week, savedSlots, eaters: told ?? null, ...read };
  }, [weeks, people, settings, monday]);
  return useResource(load);
}
