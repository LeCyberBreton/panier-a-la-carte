import { normalizeText } from "../ingredients/normalize.js";
import { foodOf } from "./foods.js";
import { PhraseReader } from "./phraseReader.js";
import { PHRASE_WORDS } from "./phraseWords.js";
import { toBaseQuantity } from "./quantity.js";

// A comma or a point between two figures belongs to a number.
const BREAKS = /[\n;!?•+]+|,(?!\d)|(?<!\d),|\.(?=\s|$)/;
const MIN_KNOWN = 3;

const writeLabel = (words) => {
  const text = words.join(" ").replace(/' /g, "'");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Names of the catalogue that hold a word which would cut them in two.
function wholeNames(entries, { links, articles, numbers }) {
  const cuts = (word) =>
    links.has(word) || articles.has(word) || Object.hasOwn(numbers, word);
  return entries
    .flatMap(({ names, name }) => (names ? Object.values(names) : [name]))
    .map((name) => normalizeText(name).split(" "))
    .filter((words) => words.some(cuts));
}

// "lait pain beurre": known foods said in a row, without anything between.
function apart({ words, amount }) {
  const known = words.length >= MIN_KNOWN && words.every((one) => foodOf(one));
  return known && !amount
    ? words.map((word) => ({ words: [word], amount: null }))
    : [{ words, amount }];
}

/**
 * The articles of a phrase said or typed at once, such as "deux kilos de
 * pommes, du lait et six œufs" (CRS-16). Everything is read on the device; what is
 * not understood stays in a name, for the person to correct.
 * @param {string} text The phrase.
 * @param {"fr"|"en"} language The language of the interface.
 * @param {object[]} [entries] The ingredients, whose names are kept whole.
 * @returns {{label: string, quantity: number|null, unit: string|null}[]} The
 *   articles, in the order they were said.
 */
export function readPhrase(text, language, entries = []) {
  const table = PHRASE_WORDS[language] ?? PHRASE_WORDS.fr;
  const whole = wholeNames(entries, table);
  const found = [];
  for (const part of text.split(BREAKS)) {
    const reader = new PhraseReader(part, table, whole);
    // "lait, 2 litres": a quantity alone belongs to the article before.
    reader.found = found.splice(-1);
    found.push(...reader.read());
  }
  return found.flatMap(apart).map(({ words, amount }) => ({
    label: writeLabel(words),
    ...(amount
      ? toBaseQuantity(amount.value, amount.unit ?? "piece")
      : { quantity: null, unit: null }),
  }));
}
