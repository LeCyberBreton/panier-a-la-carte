import { EQUIPMENT, MEALS, SEASONS } from "../recipeRules.js";

// The words of the request, in the language the recipe is asked in.
const WORDS = {
  fr: {
    ask: "Écris une recette originale pour",
    meals: {
      breakfast: "un petit déjeuner",
      lunch: "un déjeuner",
      snack:
        "un goûter à la française (collation de l'après-midi, plutôt sucrée : fruit, laitage, gâteau, tartine…)",
      dinner: "un dîner",
    },
    habits: "Respecte les habitudes de repas en France.",
    servings: "Nombre de portions",
    prep: "Préparation au plus {} minutes",
    cook: "Cuisson au plus {} minutes",
    never: "N'utilise jamais ces ingrédients",
    other: "Autres contraintes",
    dry: "Donne le poids du riz, des pâtes et des légumineuses secs, avant cuisson.",
    noAdvice:
      "Ne donne aucun avis sur les FODMAP ni sur la santé : il ne sera pas utilisé.",
    format:
      "Réponds seulement par un objet JSON dans un bloc de code, en français, avec exactement ces champs :",
  },
  en: {
    ask: "Write one original recipe for",
    meals: {
      breakfast: "breakfast",
      lunch: "lunch",
      snack:
        "an afternoon snack in the French way (goûter: rather sweet, such as fruit, a dairy product, a cake or bread with a spread)",
      dinner: "dinner",
    },
    habits: "Follow French meal habits.",
    servings: "Servings",
    prep: "Preparation at most {} minutes",
    cook: "Cooking at most {} minutes",
    never: "Never use these ingredients",
    other: "Other constraints",
    dry: "Give the weight of rice, pasta and dried legumes dry, before cooking.",
    noAdvice: "Give no opinion on FODMAPs or health: it will not be used.",
    format:
      "Answer only with a JSON object in a code block, in English, with exactly these fields:",
  },
};

const list = (codes) => codes.map((code) => `"${code}"`).join(" | ");
// The shape of the answer, the same in both languages: codes, not words.
const FORMAT = `{
  "title": string,
  "servings": number,
  "meals": [${list(MEALS)}],
  "prepMinutes": number,
  "cookMinutes": number,
  "restMinutes": number or null,
  "ingredients": [{ "quantity": number or null, "unit": "g" | "kg" | "ml" | "l" | "tbsp" | "tsp" | "piece", "name": string }],
  "steps": [string],
  "seasons": [${list(SEASONS)}],
  "equipment": [${list(EQUIPMENT)}],
  "portable": boolean
}`;

/**
 * Writes the request to copy into an external AI assistant (REC-20). It holds
 * only what the user chose: no name, no journal (REC-21). The meals are named
 * in words, with French habits: a "snack" is a goûter, not a savoury nibble.
 * @param {{language: "fr"|"en", meals: string[], servings: number,
 *   maxPrep: number|null, maxCook: number|null, exclusions: string[],
 *   other: string}} choices What the recipe must be.
 * @returns {string} The request.
 */
export function assistantRequest(choices) {
  const words = WORDS[choices.language];
  const lines = [
    `${words.ask}: ${choices.meals.map((meal) => words.meals[meal]).join(", ")}.`,
    words.habits,
    `${words.servings}: ${choices.servings}.`,
  ];
  if (choices.maxPrep !== null) {
    lines.push(`${words.prep.replace("{}", choices.maxPrep)}.`);
  }
  if (choices.maxCook !== null) {
    lines.push(`${words.cook.replace("{}", choices.maxCook)}.`);
  }
  if (choices.exclusions.length > 0) {
    lines.push(`${words.never}: ${choices.exclusions.join(", ")}.`);
  }
  if (choices.other.trim()) {
    lines.push(`${words.other}: ${choices.other.trim()}`);
  }
  lines.push(words.dry, words.noAdvice, words.format, FORMAT);
  return lines.join("\n");
}
