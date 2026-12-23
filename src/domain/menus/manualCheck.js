import { countUses, followersOf, repetitionKey } from "./generate.js";
import { slotLimits } from "./limits.js";
import { slotBlocks } from "./slotBlocks.js";

// A recipe chosen by hand (2.2, "Choix manuel"): an allergy refuses it while
// the guest is there; an intolerance, a diet or a trigger asks to confirm,
// naming the guest; the rest is allowed and pointed out.
const REFUSED = ["allergen", "allergenUnknown"];
const CONFIRM = ["diet", "dietUnknown", "trigger", "fodmap"];
const NO_LIMITS = { prep: null, cook: null };

const keyOf = (reason) =>
  [
    reason.code,
    reason.personId,
    reason.allergen ?? reason.diet ?? reason.ingredientId ?? reason.subgroup,
  ].join("|");

// Foods "to avoid" of the guests: allowed, pointed out (FOY-15).
function avoided(recipe, guests) {
  const ids = new Set(
    recipe.lines.filter((l) => !l.optional).map((l) => l.ingredientId),
  );
  return guests.flatMap((person) =>
    person.dislikes
      .filter((d) => d.level === "avoid" && ids.has(d.ingredientId))
      .map((d) => ({
        code: "avoid",
        personId: person.id,
        ingredientId: d.ingredientId,
      })),
  );
}

// What the week says of the recipe: already on the menu, above the budget.
function weekNotes(recipe, week, index, context) {
  const slot = week.slots[index];
  const others = week.slots.filter((_slot, place) => place !== index);
  const used = countUses(others).get(repetitionKey(slot.meal, recipe.id)) ?? 0;
  const max = ["lunch", "dinner"].includes(slot.meal) ? 1 : 4;
  const budget = context.budget ?? null;
  return [
    used >= max && { code: "repeated" },
    budget && recipe.cost > budget && { code: "budget" },
  ].filter(Boolean);
}

/**
 * What choosing a recipe by hand for a slot means: refused, to confirm, or
 * allowed with what is pointed out. The guests of the meals that eat its
 * leftovers count too (MEN-24).
 * @param {object} recipe The recipe, with its labels.
 * @param {object} week The week.
 * @param {number} index The place of the slot among the 28.
 * @param {object} context byId, people, dayLimits, budget.
 * @returns {{refused: object[], confirm: object[], notes: object[]}} The
 *   reasons, each with a code and, for a guest, a personId.
 */
export function manualCheck(recipe, week, index, context) {
  const slot = week.slots[index];
  const limits = slotLimits(context.dayLimits, week, slot);
  const followers = followersOf(week.slots, index);
  const reasons = [
    ...slotBlocks(recipe, slot, { ...context, limits }),
    ...followers.flatMap((other) =>
      slotBlocks(recipe, other, { ...context, limits: NO_LIMITS }).filter(
        (reason) => reason.personId,
      ),
    ),
  ];
  const guests = [slot, ...followers]
    .flatMap((s) => s.guests)
    .filter((id, place, all) => all.indexOf(id) === place)
    .map((id) => context.people.get(id))
    .filter(Boolean);
  const unique = new Map(
    [...reasons, ...avoided(recipe, guests)].map((r) => [keyOf(r), r]),
  );
  const all = [...unique.values()];
  return {
    refused: all.filter((r) => REFUSED.includes(r.code)),
    confirm: all.filter((r) => CONFIRM.includes(r.code)),
    notes: [
      ...all.filter((r) => ![...REFUSED, ...CONFIRM].includes(r.code)),
      ...weekNotes(recipe, week, index, context),
    ],
  };
}

/** @returns {boolean} Whether a check finds nothing to say. */
export const isClear = ({ refused, confirm, notes }) =>
  refused.length + confirm.length + notes.length === 0;

/**
 * The guests a check asks to look at before the meal: an allergy, a diet or
 * a trigger of theirs is in the recipe (SIM-19, "À vérifier : prénom").
 * @param {{refused: object[], confirm: object[]}} check A manual check.
 * @returns {string[]} The ids of these guests, each once.
 */
export const guestsToCheck = ({ refused, confirm }) => [
  ...new Set([...refused, ...confirm].map((r) => r.personId).filter(Boolean)),
];
