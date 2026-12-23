// Accents are separate marks once a text is decomposed.
const ACCENTS = /\p{Diacritic}/gu;

/**
 * What makes two labels the same article: capitals, accents and extra spaces
 * are ignored, plurals are not.
 * @param {string} label The label typed by the user.
 * @returns {string} The key to compare.
 */
export function itemKey(label) {
  return label
    .normalize("NFD")
    .replace(ACCENTS, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
