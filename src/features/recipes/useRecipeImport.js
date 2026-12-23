import { useState } from "react";

import {
  checkLine,
  importLines,
} from "../../domain/recipes/import/importLines.js";
import { importedForm } from "../../domain/recipes/import/importedForm.js";

// The fields of an ingredient of the user's own, made from a pasted line.
function ownIngredient(line) {
  const name = line.read.name || line.text.trim();
  const unit = ["g", "ml", "piece"].includes(line.read.unit)
    ? line.read.unit
    : "g";
  return { name, aisle: "other", unit };
}

// Checks the lines read, and gives each its place, which never changes.
function reviewOf(pasted, entries, more = {}) {
  const lines = importLines(pasted.ingredients, entries);
  return {
    pasted,
    more,
    lines: lines.map((line, place) => ({ ...line, place, skipped: false })),
  };
}

// Changes the line at a place.
const changeAt = (review, place, change) => ({
  ...review,
  lines: review.lines.map((line) =>
    line.place === place ? change(line) : line,
  ),
});

// Opens the lines kept as the draft of a new recipe.
async function goOn(recipes, review, language) {
  const kept = review.lines.filter((line) => !line.skipped);
  const form = importedForm(review.pasted, kept, language, review.more);
  await recipes.saveDraft("new", form);
  window.location.hash = "#/recipes/new";
}

/**
 * The check of the lines of a recipe from an assistant's answer against the
 * catalogue, then the form of a new recipe (REC-20 to REC-25).
 * @param {{recipes: object, ingredients: object, entries: object[],
 *   language: string}} options The repositories, every ingredient, and the
 *   language of the interface.
 */
export function useRecipeImport({ recipes, ingredients, entries, language }) {
  const [review, setReview] = useState(null);

  // A recipe read from an assistant's answer, with its other fields.
  const start = (pasted, more) => setReview(reviewOf(pasted, entries, more));
  const choose = (place, entry) =>
    setReview((current) =>
      changeAt(current, place, (line) => ({
        ...line,
        ...checkLine(line, entry),
      })),
    );
  const create = async (line) => {
    const record = await ingredients.createOwn(ownIngredient(line));
    choose(line.place, { ...record, state: null });
  };
  const skip = (place, skipped) =>
    setReview((current) =>
      changeAt(current, place, (line) => ({ ...line, skipped })),
    );

  const go = () => goOn(recipes, review, language);

  return {
    review,
    start,
    back: () => setReview(null),
    choose,
    create,
    skip,
    go,
  };
}
