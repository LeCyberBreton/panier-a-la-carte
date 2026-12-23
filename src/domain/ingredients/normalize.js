// Letters that decomposing does not split into a letter and a mark.
const LIGATURES = { œ: "oe", æ: "ae" };

// A plural is only taken off a word long enough to keep its meaning.
const MIN_PLURAL_LENGTH = 4;

/**
 * Turns a text into what is compared in a search: no case, no accent, no
 * punctuation (CAT-02).
 * @param {string} text Any text.
 * @returns {string} The words, in lower case and separated by one space.
 */
export function normalizeText(text) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[œæ]/g, (letter) => LIGATURES[letter])
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Splits a text into the words that a search compares. The final "s" or "x"
 * of a plural is dropped, on both sides of the comparison.
 * @param {string} text Any text.
 * @returns {string[]} The words.
 */
export function searchWords(text) {
  const words = normalizeText(text).split(" ").filter(Boolean);
  return words.map((word) =>
    word.length >= MIN_PLURAL_LENGTH ? word.replace(/[sx]$/, "") : word,
  );
}

/**
 * The letter a name is filed under in the catalogue, A to Z: no accent, a
 * ligature by its first letter ("Œuf" under O), "#" for a figure.
 * @param {string} text The name.
 * @returns {string} One capital letter, or "#".
 */
export function initialOf(text) {
  const first = normalizeText(text).charAt(0);
  return /\p{L}/u.test(first) ? first.toUpperCase() : "#";
}
