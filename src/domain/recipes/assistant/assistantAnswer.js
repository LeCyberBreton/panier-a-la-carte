import { EQUIPMENT, MEALS, SEASONS } from "../recipeRules.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isWhole = (value) => Number.isInteger(value) && value >= 0;
const isCodes = (codes) => (value) =>
  Array.isArray(value) && value.every((code) => codes.includes(code));
const isLine = (line) =>
  line !== null &&
  typeof line === "object" &&
  isText(line.name) &&
  (line.quantity === null ||
    line.quantity === undefined ||
    (Number.isFinite(line.quantity) && line.quantity > 0)) &&
  (line.unit === undefined || line.unit === null || isText(line.unit));

// What each field must be; the optional ones may be missing.
const FIELDS = {
  title: [isText, true],
  servings: [(v) => Number.isInteger(v) && v >= 1, true],
  meals: [(v) => isCodes(MEALS)(v) && v.length > 0, true],
  prepMinutes: [isWhole, true],
  cookMinutes: [isWhole, true],
  restMinutes: [(v) => v === null || isWhole(v), false],
  ingredients: [
    (v) => Array.isArray(v) && v.length > 0 && v.every(isLine),
    true,
  ],
  steps: [(v) => Array.isArray(v) && v.every(isText), false],
  seasons: [(v) => isCodes(SEASONS)(v) && v.length > 0, false],
  equipment: [isCodes(EQUIPMENT), false],
  portable: [(v) => typeof v === "boolean", false],
};

// The JSON object of an answer: in a code block, or the outermost braces.
function jsonOf(text) {
  const block = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const inner = block ? block[1] : text;
  const start = inner.indexOf("{");
  const end = inner.lastIndexOf("}");
  return start >= 0 && end > start ? inner.slice(start, end + 1) : null;
}

// A line of ingredients as an import reads it: "200 g carrots".
const lineText = ({ quantity, unit, name }) =>
  [quantity ?? "", quantity ? (unit ?? "") : "", name].join(" ").trim();

/**
 * Reads the answer of an assistant and checks its structure (REC-23). Any
 * opinion it gives on FODMAPs or health is ignored (REC-24).
 * @param {string} text The answer, as pasted.
 * @returns {{ok: true, recipe: object}|{ok: false, error: string,
 *   field?: string}} The recipe, shaped as a pasted one with the meals,
 *   seasons, equipment and picnic flag; or why it is refused: "noJson",
 *   "badJson" or "field".
 */
export function readAssistantAnswer(text) {
  const json = jsonOf(text);
  if (json === null) {
    return { ok: false, error: "noJson" };
  }
  let data;
  try {
    data = JSON.parse(json);
  } catch {
    return { ok: false, error: "badJson" };
  }
  const wrong = Object.entries(FIELDS).find(
    ([name, [isValid, required]]) =>
      (required || data?.[name] !== undefined) && !isValid(data?.[name]),
  );
  if (wrong) {
    return { ok: false, error: "field", field: wrong[0] };
  }
  return {
    ok: true,
    recipe: {
      title: data.title.trim(),
      servings: data.servings,
      prepMinutes: data.prepMinutes,
      cookMinutes: data.cookMinutes,
      restMinutes: data.restMinutes ?? null,
      ingredients: data.ingredients.map(lineText),
      steps: (data.steps ?? []).join("\n"),
      meals: data.meals,
      seasons: data.seasons ?? [...SEASONS],
      equipment: data.equipment ?? [],
      portable: data.portable ?? false,
    },
  };
}
