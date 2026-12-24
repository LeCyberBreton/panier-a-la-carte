const HOUR = 3600;
const MINUTE = 60;
// Longer than a day, a duration is not something to wait for in a kitchen.
const LONGEST = 24 * HOUR;

// "1.", "2)", "-" or "Step 3:" at the start of a line: the screen numbers the
// steps itself.
const MARK =
  /^\s*(?:(?:étape|step)\s*\d+\s*[:.)-]?|\d{1,2}[.)](?=\s)|[-•*])\s*/iu;

/**
 * The steps of a recipe, written as free text: one per line.
 * @param {string|null} text The steps, as typed.
 * @returns {string[]} One text per step, without its number or its dash.
 */
export function stepsOf(text) {
  return (text ?? "")
    .split(/\r?\n/)
    .map((line) => line.replace(MARK, "").trim())
    .filter(Boolean);
}

// A number that is not the end of a fraction ("1/2") or of another number.
const NUMBER = String.raw`(?<![\d/.,])(\d+(?:[.,]\d+)?)`;
// "12 à 15", "12-15", "12 to 15": the shorter time is the one counted.
const RANGE = String.raw`(?:\s*(?:à|ou|to|or|-|–)\s*\d+(?:[.,]\d+)?)?`;
// "30 more minutes": a word may stand between the number and its unit.
const MORE = String.raw`(?:\s+(?:more|extra|petites|bonnes))?`;
const END = String.raw`(?![\p{L}\d])`;
const HOURS = String.raw`(?:heures?|hours?|hrs?|h)`;
const MINUTES = String.raw`(?:minutes?|mins?|mn)`;
const SECONDS = String.raw`(?:secondes?|seconds?|secs?)`;
const DURATION = new RegExp(
  [
    String.raw`${NUMBER}\s*${HOURS}\s*(\d{1,2})(?:\s*${MINUTES})?${END}`,
    `${NUMBER}${RANGE}${MORE}\\s*(?:(${HOURS})|(${MINUTES})|(${SECONDS}))${END}`,
  ].join("|"),
  "giu",
);

const numberOf = (text) => Number(text.replace(",", "."));

function secondsOf([, hours, minutes, amount, inHours, inMinutes]) {
  if (hours) {
    return numberOf(hours) * HOUR + Number(minutes) * MINUTE;
  }
  if (inHours) {
    return numberOf(amount) * HOUR;
  }
  return numberOf(amount) * (inMinutes ? MINUTE : 1);
}

/**
 * A step cut where it gives a time to wait, so that the time can be shown
 * and counted: "Cook for ", "20 minutes", " over a low heat". Read in French
 * and in English, whatever the language of the interface.
 * @param {string} step The text of one step.
 * @returns {{text: string, seconds: number|null}[]} The parts in their
 *   order, which put together give the step again; the seconds of a time.
 */
export function partsOf(step) {
  const parts = [];
  let from = 0;
  for (const match of step.matchAll(DURATION)) {
    const seconds = Math.round(secondsOf(match));
    if (seconds > 0 && seconds <= LONGEST) {
      parts.push({ text: step.slice(from, match.index), seconds: null });
      parts.push({ text: match[0], seconds });
      from = match.index + match[0].length;
    }
  }
  parts.push({ text: step.slice(from), seconds: null });
  return parts.filter(({ text }) => text !== "");
}

/**
 * The times a step asks to wait, each one once.
 * @param {string} step The text of one step.
 * @returns {number[]} In seconds, in the order of the text.
 */
export function durationsOf(step) {
  const found = partsOf(step).map(({ seconds }) => seconds);
  return [...new Set(found.filter((seconds) => seconds !== null))];
}
