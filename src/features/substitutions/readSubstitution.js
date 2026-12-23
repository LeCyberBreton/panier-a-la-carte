import { isRole } from "../../domain/substitutions/roles.js";

/**
 * Reads the form of a substitution of the user's own. The quantity is typed as
 * grams of replacement for 100 g of the ingredient replaced, which is how a
 * kitchen thinks of it; it is kept as grams for one gram.
 * @param {{toId: string, per100: string, role: string, note: string}} form
 *   What was typed.
 * @returns {{fields: object}|{error: "errorIngredient"|"errorRatio"}} The
 *   fields of the record, or what is wrong.
 */
export function readSubstitution({ toId, per100, role, note }) {
  if (!toId) {
    return { error: "errorIngredient" };
  }
  const grams = Number(per100.trim().replace(",", "."));
  if (!per100.trim() || !Number.isFinite(grams) || grams <= 0) {
    return { error: "errorRatio" };
  }
  return {
    fields: {
      toId,
      ratio: grams / 100,
      role: isRole(role) ? role : "other",
      note: note.trim(),
    },
  };
}
