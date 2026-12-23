import { dependents, proposeLeftovers } from "./leftovers.js";
import { slotLimits } from "./limits.js";
import { seededRandom } from "./random.js";
import { proposeComplements } from "./complements.js";
import { chosenIn, drawBest, NO_NUTRITION } from "./draw.js";
import { weekState } from "./rank.js";
import { slotBlocks } from "./slotBlocks.js";

// A dish once a week at lunch and dinner, four times at breakfast and snack
// (MEN-23, S12).
const MAINS = ["lunch", "dinner"];
const timesAllowed = (meal) => (MAINS.includes(meal) ? 1 : 4);
export const repetitionKey = (meal, recipeId) =>
  `${MAINS.includes(meal) ? "main" : meal}:${recipeId}`;

/** A slot to fill: a meal, not locked, not a free meal, not leftovers. */
export const fillable = (slot) =>
  !["noMeal", "locked", "leftovers"].includes(slot.state) && !slot.freeText;

const NO_LIMITS = { prep: null, cook: null };

export function countUses(slots) {
  const uses = new Map();
  for (const slot of slots) {
    if (slot.recipeId) {
      const key = repetitionKey(slot.meal, slot.recipeId);
      uses.set(key, (uses.get(key) ?? 0) + 1);
    }
  }
  return uses;
}

/**
 * The recipes that fit a slot, in a fixed order, and under their weekly
 * repetitions. Those that eat its leftovers must be able to eat it too,
 * without time limits, as nothing is cooked for them (MEN-24).
 * @param {object} slot The slot.
 * @param {object} context recipes, byId, people, dayLimits, week, uses, and
 *   followers: the slots that eat its leftovers.
 * @returns {object[]} The recipes.
 */
export function fitting(slot, context) {
  const { recipes, week, dayLimits, uses, followers = [] } = context;
  const limits = slotLimits(dayLimits, week, slot);
  const suits = (recipe, other, own) =>
    slotBlocks(recipe, other, { ...context, limits: own }).length === 0;
  return recipes.filter(
    (recipe) =>
      (uses.get(repetitionKey(slot.meal, recipe.id)) ?? 0) <
        timesAllowed(slot.meal) &&
      suits(recipe, slot, limits) &&
      followers.every((other) => suits(recipe, other, NO_LIMITS)),
  );
}

/** @returns {object[]} The slots that eat the leftovers of a slot. */
export const followersOf = (slots, index) =>
  dependents(slots, index).map((place) => slots[place]);

/**
 * Fills the slots of a week with recipes (MEN-20): every slot to fill, or
 * only those without a recipe. Locked slots, free meals and "no meal" stay as
 * they are (MEN-21), and leftovers chosen by hand; the generation proposes
 * leftovers up to the number wanted for the week (MEN-24). Among the recipes that fit, the best ranked are drawn
 * (2.2, step 2), then complements of the balance (M2). A slot with no fitting recipe is left to fill; its cause is
 * told on its screen (MEN-25).
 * @param {{week: object, recipes: object[], byId: Map<string, object>,
 *   people: Map<string, object>, dayLimits: object, nutrition?: object,
 *   budget?: number|null, onlyEmpty?: boolean}} input The week and what
 *   decides.
 * @returns {object[]} The 28 slots, filled.
 */
// Slots to fill again are emptied; leftovers proposed before are proposed
// again, unless only empty slots are filled.
function emptied(week, redo, onlyEmpty) {
  return week.slots.map((slot) => {
    if (slot.leftovers) {
      return slot.leftovers.proposed && !onlyEmpty
        ? { ...slot, leftovers: null, state: "toFill", recipeId: null }
        : slot;
    }
    return redo(slot) ? { ...slot, recipeId: null, state: "toFill" } : slot;
  });
}

// Leftovers whose meal found no recipe: the slot is to fill again.
const withoutLost = (slots) =>
  slots.map((slot) =>
    slot.leftovers?.proposed && !slots[slot.leftovers.from].recipeId
      ? { ...slot, leftovers: null, state: "toFill" }
      : slot,
  );

export function generateWeek({ week, onlyEmpty = false, ...context }) {
  const random = seededRandom(week.seed ?? 0);
  const recipes = [...context.recipes].sort((a, b) => a.id.localeCompare(b.id));
  const byRecipe = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const ranking = {
    ...context,
    nutrition: context.nutrition ?? NO_NUTRITION,
    brings: new Map(),
    random,
  };
  const redo = (slot) => fillable(slot) && !(onlyEmpty && slot.recipeId);
  let slots = emptied(week, redo, onlyEmpty);
  slots = proposeLeftovers(
    slots,
    week.leftoversWanted ?? 0,
    (index) => redo(slots[index]),
    random,
  );
  const uses = countUses(slots);
  slots.forEach((slot, index) => {
    const followers = followersOf(slots, index);
    const found = redo(slot)
      ? fitting(slot, { ...context, recipes, week, uses, followers })
      : [];
    if (found.length > 0) {
      const state = weekState(chosenIn(slots, index, byRecipe), ranking);
      const recipe = drawBest(found, slot, state, ranking);
      slots[index] = { ...slot, recipeId: recipe.id, state: "proposed" };
      const key = repetitionKey(slot.meal, recipe.id);
      uses.set(key, (uses.get(key) ?? 0) + 1);
    }
  });
  const filled = withoutLost(slots);
  // Complements for the meals this generation changed (M2).
  const open = (index) => filled[index] !== week.slots[index];
  return proposeComplements(filled, { ...ranking, byRecipe, open });
}
