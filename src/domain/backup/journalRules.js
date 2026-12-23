import { isBristol, isMoment, isScore } from "../journal/entries.js";
import { isMealMark } from "../journal/meals.js";
import { isCustomScores } from "../journal/symptoms.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";

/**
 * What a journal entry holds (2.9): the person, the moment to the minute, the
 * symptoms noted or null when not noted (JRN-02), the scores of the personal
 * symptoms noted, by symptom id (JRN-03), the meals linked (J6), the transit
 * and a note.
 */
export const JOURNAL_ENTRY_RULES = {
  personId: isText,
  at: isMoment,
  pain: isScore,
  bloating: isScore,
  gas: isScore,
  custom: isCustomScores,
  meals: (value) => Array.isArray(value) && value.every(isMealMark),
  bristol: isBristol,
  note: (value) => typeof value === "string",
};

/** An entry saved before the personal symptoms and the meals has none. */
export const JOURNAL_ENTRY_DEFAULTS = { custom: {}, meals: [] };
