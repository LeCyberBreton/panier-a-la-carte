import { gramsOf } from "../verdict/grams.js";

/**
 * Adds up the saturated fat of a portion (FOY-18). A content that is unknown is
 * said to be unknown and is never counted as zero (FOY-30): the total then only
 * covers what is known, and `complete` is false.
 * No ceiling is applied here: the application invents none (FOY-31).
 * @param {{entry: object, quantity: number}[]} lines The ingredients of the
 *   portion, with their quantity in their base unit.
 * @returns {{grams: number, complete: boolean,
 *   contributions: {id: string, grams: number}[],
 *   unknown: {id: string, reason: "content"|"conversion"}[]}} The grams of
 *   saturated fat that are known, what each ingredient brings, and what could
 *   not be worked out.
 */
export function saturatedFatOf(lines) {
  const contributions = [];
  const unknown = [];
  for (const { entry, quantity } of lines.filter((l) => l.quantity > 0)) {
    const fat = entry.saturatedFat;
    const grams = fat ? gramsOf(entry, quantity) : null;
    if (!fat) {
      unknown.push({ id: entry.id, reason: "content" });
    } else if (grams === null) {
      unknown.push({ id: entry.id, reason: "conversion" });
    } else {
      contributions.push({ id: entry.id, grams: (grams * fat.gPer100g) / 100 });
    }
  }
  contributions.sort((a, b) => b.grams - a.grams);
  const total = contributions.reduce((sum, { grams }) => sum + grams, 0);
  return {
    grams: total,
    complete: unknown.length === 0,
    contributions,
    unknown,
  };
}
