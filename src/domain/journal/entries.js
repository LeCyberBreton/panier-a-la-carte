import { localDate } from "../menus/dates.js";

import { customOf } from "./symptoms.js";

/** The symptoms every entry offers, each from 0 to 10 (2.9). */
export const SCALES = ["pain", "bloating", "gas"];

/** The Bristol stool scale, from 1 to 7. */
export const BRISTOL = [1, 2, 3, 4, 5, 6, 7];

const pad = (value) => String(value).padStart(2, "0");

/**
 * The moment on this device, to the minute, with no time zone, as meal dates
 * are (DAT-03): "2026-12-10T08:30".
 * @param {Date} [now]
 */
export const localMoment = (now = new Date()) =>
  `${localDate(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

/** @returns {boolean} Whether a value is a moment as localMoment writes it. */
export const isMoment = (value) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value);

/** A score from 0 to 10, or null when not noted (JRN-02). */
export const isScore = (value) =>
  value === null || (Number.isInteger(value) && value >= 0 && value <= 10);

/** A Bristol type, or null when not noted. */
export const isBristol = (value) => value === null || BRISTOL.includes(value);

/**
 * A new entry: nothing noted yet (JRN-02), now (J7).
 * @param {string|null} personId The person proposed (J5).
 * @param {Date} [now]
 */
export const blankEntry = (personId, now) => ({
  personId,
  at: localMoment(now),
  pain: null,
  bloating: null,
  gas: null,
  custom: {},
  meals: [],
  bristol: null,
  note: "",
});

/**
 * Whether anything was noted: a symptom, the transit or a note. A score of 0
 * is noted (JRN-02).
 * @param {object} entry
 */
export const hasContent = (entry) =>
  SCALES.some((scale) => entry[scale] !== null) ||
  Object.keys(customOf(entry)).length > 0 ||
  entry.bristol !== null ||
  entry.note.trim() !== "";

/**
 * The entries by day, the latest day and the latest entry first (JRN-07).
 * @param {object[]} entries
 * @returns {{date: string, entries: object[]}[]}
 */
export function entriesByDay(entries) {
  const days = new Map();
  for (const entry of [...entries].sort((a, b) => b.at.localeCompare(a.at))) {
    const date = entry.at.slice(0, 10);
    days.set(date, [...(days.get(date) ?? []), entry]);
  }
  return [...days].map(([date, list]) => ({ date, entries: list }));
}

/**
 * The person to propose (J5): the one of the latest entry made, or the only
 * person of the household, if still there.
 * @param {object[]} entries The entries, any order.
 * @param {object[]} people The people of the household.
 * @returns {string|null}
 */
export function proposedPerson(entries, people) {
  const known = new Set(people.map(({ id }) => id));
  const latest = [...entries]
    .filter(({ personId }) => known.has(personId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  if (latest) {
    return latest.personId;
  }
  return people.length === 1 ? people[0].id : null;
}
