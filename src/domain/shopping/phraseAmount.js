const DIGITS = /^[x×]?(\d+(?:[.,]\d+)?)([a-z]+)?$/;

const measure = (word, { units }) =>
  units[word] ?? units[word?.replace(/s$/, "")] ?? null;

// Adds a number word to those before it, or gives null when it starts
// something else: "vingt cinq" is 25, "deux trois" is not 5.
function joined(total, last, value) {
  if (total === null) {
    return value;
  }
  if (value === 100) {
    return total < 10 ? total * 100 : null;
  }
  if (total === 4 && value === 20) {
    return 80;
  }
  return last >= 20 && value < 20 ? total + value : null;
}

// A number in words, from a position: its value and how many words it takes.
function wordsNumber(words, start, { numbers }) {
  let total = null;
  let last = 0;
  let at = start;
  while (at < words.length) {
    const parts = words[at].split("-").filter((part) => part !== "et");
    let next = total;
    for (const part of parts) {
      const value = Object.hasOwn(numbers, part) ? numbers[part] : null;
      next = value === null ? null : joined(next, last, value);
      if (next === null) break;
      last = next === 80 ? 80 : value;
    }
    if (next === null || parts.length === 0) break;
    total = next;
    at += 1;
  }
  return total === null ? null : { value: total, next: at };
}

// "demi-litre", "un demi litre", "half a pound": the half of a measure.
function halfMeasure(words, start, table) {
  const { half, numbers } = table;
  let at = start;
  if (numbers[words[at]] === 1 && words[at + 1]?.startsWith(half)) {
    at += 1;
  }
  const [first, joinedUnit] = (words[at] ?? "").split("-");
  if (first.replace(/e$/, "") !== half) {
    return null;
  }
  const skip = numbers[words[at + 1]] === 1 ? 2 : 1;
  const found = measure(joinedUnit ?? words[at + skip], table);
  return found && { value: 0.5, found, next: at + (joinedUnit ? 1 : skip + 1) };
}

// "2", "2kg", "x6" or a number in words, then its measure if there is one.
function wholeMeasure(words, start, table) {
  const [, digits, stuck] = words[start].match(DIGITS) ?? [];
  if (digits) {
    const value = Number(digits.replace(",", "."));
    if (stuck) {
      const found = measure(stuck, table);
      return found && { value, found, next: start + 1 };
    }
    const found = measure(words[start + 1], table);
    return { value, found, next: start + (found ? 2 : 1) };
  }
  const number = wordsNumber(words, start, table);
  const found = number && measure(words[number.next], table);
  return number && { ...number, found, next: number.next + (found ? 1 : 0) };
}

/**
 * Reads a quantity in the words of a phrase: "2 kg", "500g", "deux litres et
 * demi", "une douzaine", "un demi-litre" (CRS-16).
 * @param {string[]} words The words, as itemKey() leaves them.
 * @param {number} start Where to read.
 * @param {object} table The words of the language, from PHRASE_WORDS.
 * @returns {{value: number, unit: string|null, next: number}|null} The
 *   quantity, its unit when one is said, and the position after it.
 */
export function readAmount(words, start, table) {
  const read =
    halfMeasure(words, start, table) ?? wholeMeasure(words, start, table);
  if (!read || !(read.value > 0)) {
    return null;
  }
  let { value, next } = read;
  // "un kilo et demi", "a pound and a half"
  const rest = words.slice(next, next + 3).join(" ");
  const more = read.found && rest.match(/^(et demie?|and a half)( |$)/);
  if (more) {
    value += 0.5;
    next += more[1].split(" ").length;
  }
  const { unit = null, factor = 1 } = read.found ?? {};
  return { value: value * factor, unit, next };
}
