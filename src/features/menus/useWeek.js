import { useCallback } from "react";

import { useResource } from "../shopping/useResource.js";

/**
 * The week that starts on a Monday, the people of the household, the time
 * limits of each day and the budget, read together and again after each
 * change; for a week not prepared, the weeks before it, to copy (MEN-26).
 * @param {{weeks: object, people: object, settings: object,
 *   monday: string}} props The repositories and the Monday.
 * @returns {object} As useResource: value {week, everyone, limits,
 *   budget, landmarks, past}, run…
 */
export function useWeek({ weeks, people, settings, monday }) {
  const load = useCallback(async () => {
    const [week, everyone, limits, budget, landmarks] = await Promise.all([
      weeks.forMonday(monday),
      people.all(),
      settings.getDayLimits(),
      settings.getHouseholdBudget(),
      // The signs of the foods to watch go with the landmarks (J10).
      settings.getLandmarks?.() ?? true,
    ]);
    const past = week ? [] : await weeks.before(monday);
    return { week, everyone, limits, budget, landmarks, past };
  }, [weeks, people, settings, monday]);
  return useResource(load);
}
