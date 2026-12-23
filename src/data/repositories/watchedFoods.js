import { watchersByFood } from "../../domain/journal/watch.js";

/**
 * The foods people keep "to watch", with who watches them, for the shopping
 * list (JRN-36). Nothing when the landmarks are turned off (J10).
 * @param {{getLandmarks: () => Promise<boolean>}} settings
 * @param {{all: () => Promise<object[]>}} people
 * @returns {Promise<Record<string, string[]>>}
 */
export async function watchedFoods(settings, people) {
  return (await settings.getLandmarks())
    ? watchersByFood(await people.all())
    : {};
}
