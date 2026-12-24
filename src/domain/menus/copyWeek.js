import { weekDates } from "./dates.js";

/**
 * A past week copied to another Monday (MEN-26): the same meals, guests,
 * recipes, leftovers and complements, day for day; free days and forced
 * limits move with their day. The copy is to check again: guests, seasons
 * and recipes may have changed since.
 * @param {object} source The week to copy.
 * @param {string} monday The Monday of the copy.
 * @returns {object} What the new week holds, without its identity.
 */
export function copyWeek(source, monday) {
  const from = weekDates(source.startDate);
  const to = weekDates(monday);
  const moved = (date) => to[from.indexOf(date)];
  return {
    startDate: monday,
    copiedFrom: source.startDate,
    leftoversWanted: source.leftoversWanted ?? 0,
    days: Object.fromEntries(
      Object.entries(source.days ?? {}).map(([date, own]) => [
        moved(date),
        own,
      ]),
    ),
    slots: source.slots.map((slot) => ({
      ...slot,
      date: moved(slot.date),
      // What was at home that week is to buy again (DIS).
      atHand: null,
    })),
  };
}
