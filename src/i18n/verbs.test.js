import { describe, expect, it } from "vitest";

import english from "./en/common.json";
import french from "./fr/common.json";

const flat = (value, path = "") =>
  typeof value === "string"
    ? [[path, value]]
    : Object.entries(value).flatMap(([key, inner]) =>
        flat(inner, path ? `${path}.${key}` : key),
      );
const fr = new Map(flat(french));
const en = new Map(flat(english));

// The same verb for the same action, in both languages (ERG-07): deleting a
// record is "Supprimer" and "Delete"; taking something out of a group or a
// form is "Retirer" and "Remove" (or "Take … out").
const pairs = [
  [/^Supprimer/, /^Delete/],
  [/^Retirer/, /^(Remove|Take)/],
  [/^Annuler la suppression/, /^Undo the deletion/],
];

describe("the verbs of the actions (ERG-07)", () => {
  it.each(pairs)("%s in French is %s in English", (inFrench, inEnglish) => {
    const keys = [...fr].filter(([, text]) => inFrench.test(text));
    expect(keys.length).toBeGreaterThan(0);
    for (const [key] of keys) {
      expect(en.get(key), key).toMatch(inEnglish);
    }
  });
});

describe("the failures say what to do (UX-05, ERG-05)", () => {
  const failures = [
    "ingredients.error.load",
    "ingredients.error.save",
    "recipes.error.load",
    "shopping.error.load",
    "shopping.error.save",
    "backup.error.applyFailed",
    "backup.error.undoFailed",
    "backup.error.readFailed",
    "receive.error.applyFailed",
    "receive.error.undoFailed",
    "receive.error.readFailed",
  ];
  it.each(failures)("%s gives a next step in both languages", (key) => {
    expect(fr.get(key), key).toMatch(
      /(Rechargez|Réessayez|Choisissez|choisissez)/,
    );
    expect(en.get(key), key).toMatch(/(Reload|Try again|Choose|choose)/);
  });
});
