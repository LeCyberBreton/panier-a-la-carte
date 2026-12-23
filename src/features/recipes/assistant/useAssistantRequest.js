import { useState } from "react";

import { entryName } from "../../../domain/ingredients/resolve.js";
import { assistantRequest } from "../../../domain/recipes/assistant/assistantRequest.js";

const START = {
  meals: [],
  servings: "4",
  maxPrep: "",
  maxCook: "",
  exclusions: [],
  other: "",
};
const minutes = (text) => (/^\d+$/.test(text.trim()) ? Number(text) : null);

/**
 * The choices of a request to an assistant, and the request they make, in
 * the language of the interface (REC-20).
 * @param {object[]} entries Every ingredient, to name the exclusions.
 * @param {"fr"|"en"} language The language of the interface.
 */
export function useAssistantRequest(entries, language) {
  const [choices, setChoices] = useState(START);
  const set = (name) => (value) =>
    setChoices((current) => ({ ...current, [name]: value }));
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const names = choices.exclusions
    .filter((id) => byId.has(id))
    .map((id) => entryName(byId.get(id), language));
  const text =
    choices.meals.length === 0
      ? null
      : assistantRequest({
          language,
          meals: choices.meals,
          servings: minutes(choices.servings) || 4,
          maxPrep: minutes(choices.maxPrep),
          maxCook: minutes(choices.maxCook),
          exclusions: names,
          other: choices.other,
        });
  return { choices, set, text };
}
