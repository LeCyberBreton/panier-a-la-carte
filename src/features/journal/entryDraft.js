import {
  blankEntry,
  hasContent,
  isMoment,
  proposedPerson,
} from "../../domain/journal/entries.js";
import { keepMarks, proposedMeals } from "../../domain/journal/meals.js";
import { customOf, scoresOfPerson } from "../../domain/journal/symptoms.js";

/**
 * What is wrong with an entry being typed, or null when it can be kept: the
 * person, the moment, and something noted (JRN-02).
 * @param {object} draft The entry, with its date and time apart.
 * @returns {"errorPerson"|"errorMoment"|"nothing"|null}
 */
export function draftError(draft) {
  if (!draft.personId) {
    return "errorPerson";
  }
  if (!isMoment(`${draft.date}T${draft.time}`)) {
    return "errorMoment";
  }
  return hasContent(draft) ? null : "nothing";
}

/**
 * How the form changes the person and the personal scores of a draft (J2):
 * the scores of another person's symptoms do not follow the entry.
 * @param {object} draft
 * @param {object[]} people
 * @param {(patch: object) => void} set
 */
export function scoreSetters(draft, people, set) {
  const noted = customOf(draft);
  return {
    noted,
    setPerson: (personId) =>
      set({
        personId,
        custom: scoresOfPerson(
          people.find(({ id }) => id === personId),
          noted,
        ),
      }),
    setScore: (id, value) => {
      const rest = Object.fromEntries(
        Object.entries(noted).filter(([key]) => key !== id),
      );
      set({ custom: value === null ? rest : { ...rest, [id]: value } });
    },
  };
}

/**
 * A new entry: nothing noted, now, for the person proposed (J5, J7), with the
 * meals planned in the 24 hours before it (JRN-04).
 * @param {{entries: object[], people: object[], weeks: object[],
 *   recipes: Map<string, object>}} data
 */
export function freshEntry({ entries, people, weeks, recipes }) {
  const entry = blankEntry(proposedPerson(entries, people));
  return {
    ...entry,
    meals: proposedMeals({
      weeks,
      recipes,
      personId: entry.personId,
      at: entry.at,
    }),
  };
}

/**
 * A draft once something changed. For a new entry, a new person or moment
 * proposes the meals again, keeping what was marked (J6); an entry kept has
 * its meals as they were (DAT-08).
 * @param {object} draft The draft, with the change applied.
 * @param {object} patch The change.
 * @param {{weeks: object[], recipes: Map<string, object>}|null} planned What
 *   to propose from, or null for an entry already kept.
 */
export function withProposals(draft, patch, planned) {
  const moved = ["personId", "date", "time"].some((key) => key in patch);
  const at = `${draft.date}T${draft.time}`;
  if (!planned || !moved || !isMoment(at)) {
    return draft;
  }
  const proposed = proposedMeals({ ...planned, personId: draft.personId, at });
  return { ...draft, meals: keepMarks(proposed, draft.meals) };
}

/** The entry to type again: its moment split into a date and a time. */
export const draftOf = ({ at, ...entry }) => ({
  ...entry,
  custom: customOf(entry),
  date: at.slice(0, 10),
  time: at.slice(11, 16),
});

/** The entry to keep: its date and time joined again. */
export const entryOf = ({ date, time, ...draft }) => ({
  ...draft,
  at: `${date}T${time}`,
});
