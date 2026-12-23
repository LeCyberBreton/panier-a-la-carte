import { normalizeText } from "../ingredients/normalize.js";
import { itemKey } from "./itemKey.js";
import { readAmount } from "./phraseAmount.js";

// The words of a piece of phrase; "d'" and "l'" are words of their own.
const wordsOf = (text) =>
  text
    .replace(/[’`]/g, "'")
    .replace(/(^|\s)([dl]')(?=\S)/gi, "$1$2 ")
    .replace(/(^|\s)[-–*:]+(?=\s|\w)/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/**
 * Reads the words of a piece of phrase one after the other, and gathers its
 * articles in `found`: their words and their amount.
 */
export class PhraseReader {
  /**
   * @param {string} text The piece of phrase.
   * @param {object} table The words of the language, from PHRASE_WORDS.
   * @param {string[][]} whole Names, as normalized words, never cut in two.
   */
  constructor(text, table, whole) {
    this.raw = wordsOf(text);
    this.keys = this.raw.map(itemKey);
    this.table = table;
    this.whole = whole;
    this.found = [];
    this.start();
  }

  start() {
    this.words = [];
    this.amount = null;
  }

  // The article being read is complete; a quantity alone goes to the last one.
  end() {
    const { words, amount, found } = this;
    if (words.length > 0) {
      found.push({ words, amount });
    } else if (amount?.said && found.length > 0) {
      found.at(-1).amount ??= amount;
    }
    this.start();
  }

  // Whether the word before keeps what follows in the same article.
  held() {
    const last = this.words.length > 0 && itemKey(this.words.at(-1));
    return Boolean(last) && (this.table.keep.has(last) || this.isOf(last));
  }

  isOf(key) {
    return this.table.of.has(key);
  }

  // A quantity: before its article, or after it as in "lait 2 litres".
  takeAmount(at) {
    const amount = !this.held() && readAmount(this.keys, at, this.table);
    if (!amount) {
      return null;
    }
    const { next } = amount;
    if (this.words.length > 0) {
      const after = this.keys[next];
      const last = after === undefined || this.table.links.has(after);
      const follows = last || (amount.unit && !this.isOf(after));
      if (!follows || this.amount) {
        this.end();
      }
    }
    this.amount = { ...amount, said: true };
    if (this.words.length > 0) {
      this.end();
    }
    return next;
  }

  // The words that are not a part of a name; gives how many to skip.
  skipped(at) {
    const { links, articles, fillers } = this.table;
    const key = this.keys[at];
    const isArticle = (one) => articles.has(one) && !this.held();
    if (links.has(key)) {
      this.end();
      return 1;
    }
    if (this.isOf(key) && ["la", "l'"].includes(this.keys[at + 1])) {
      this.end();
      return 2;
    }
    if (isArticle(key)) {
      this.end();
      return 1;
    }
    const before = this.words.length === 0;
    if (before && fillers.has(key)) {
      this.amount = null;
      return 1;
    }
    return before && this.isOf(key) ? 1 : 0;
  }

  wholeAt(at) {
    const fits = (words) =>
      words.every((word, index) => {
        const key = this.keys[at + index];
        return key !== undefined && normalizeText(key) === word;
      });
    return this.whole.find(fits)?.length ?? 0;
  }

  /** @returns {{words: string[], amount: object|null}[]} The articles. */
  read() {
    for (let at = 0; at < this.raw.length;) {
      const name = this.wholeAt(at);
      const next = name ? null : this.takeAmount(at);
      const skip = name || next !== null ? 0 : this.skipped(at);
      if (next !== null) {
        at = next;
      } else if (skip > 0) {
        at += skip;
      } else {
        const taken = name || 1;
        this.words.push(...this.raw.slice(at, at + taken));
        at += taken;
      }
    }
    this.end();
    return this.found;
  }
}
