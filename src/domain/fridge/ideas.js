import { slotBlocks } from "../menus/slotBlocks.js";

// Herbs are told as missing, but weigh less than another food.
const HERBS = new Set(["chives", "parsley", "thyme", "basil"]);
// Beyond this, a dish is too far from what is left to say why it is hidden.
const MOST_LACKING = 3;
// Longer than this, in minutes, a dish comes after those one can still cook
// tonight.
const LONG = 90;
const NO_LIMITS = { prep: null, cook: null };

/**
 * Sorts the lines of a recipe by what is at home (DIS-04).
 * @param {object} recipe The recipe.
 * @param {object[]} foods The foods ticked, as fridgeFoods gives them.
 * @param {string[]} pantry The foods always in stock (CRS-03).
 * @returns {{used: object[], missing: object[], atHome: object[],
 *   optional: object[]}} What is ticked, what is missing, what is always in
 *   stock, and what can be left out.
 */
export function splitLines(recipe, foods, pantry) {
  const ticked = new Set(foods.flatMap(({ ids }) => ids));
  const parts = { used: [], missing: [], atHome: [], optional: [] };
  const placeOf = ({ ingredientId, optional }) => {
    if (ticked.has(ingredientId)) return "used";
    if (pantry.includes(ingredientId)) return "atHome";
    return optional ? "optional" : "missing";
  };
  for (const line of recipe.lines) {
    parts[placeOf(line)].push(line);
  }
  return parts;
}

// What is to finish first, then the dishes not too long for tonight, then the
// fewest missing, then the most used.
const compare = (a, b) =>
  b.urgent - a.urgent ||
  a.long - b.long ||
  a.lacking - b.lacking ||
  a.missing.length - b.missing.length ||
  b.foods.length - a.foods.length ||
  a.recipe.prepMinutes - b.recipe.prepMinutes ||
  a.recipe.id.localeCompare(b.recipe.id);

function ideaOf(recipe, { foods, first, pantry }) {
  const parts = splitLines(recipe, foods, pantry);
  const uses = foods.filter(({ ids }) =>
    parts.used.some((line) => ids.includes(line.ingredientId)),
  );
  return {
    recipe,
    missing: parts.missing,
    foods: uses,
    urgent: uses.filter(({ key }) => first.includes(key)).length,
    long: recipe.prepMinutes + recipe.cookMinutes > LONG,
    lacking: parts.missing.filter((l) => !HERBS.has(l.ingredientId)).length,
  };
}

/**
 * The dishes to cook for dinner with what is left (DIS-03, DIS-05): of the
 * season, not suspended, and that suit everyone who eats. Their time is
 * shown, never a reason to leave them out: the long ones only come later.
 * @param {{recipes: object[], foods: object[], first: string[],
 *   pantry: string[], date: string, guests: string[],
 *   byId: Map<string, object>, people: Map<string, object>}} input The
 *   recipes with their labels, the foods ticked, the keys of those to finish
 *   first, the foods always in stock, the day, who eats, and what the checks
 *   of the menus read.
 * @returns {{found: object[], hidden: {recipe: object, reasons: object[]}[]}}
 *   The dishes, the best first, and those close enough that a guest cannot
 *   eat, with the reasons (FOY-27).
 */
export function fridgeIdeas(input) {
  const { recipes, byId, people, date, guests } = input;
  const slot = { meal: "dinner", date, guests, picnic: false };
  const found = [];
  const hidden = [];
  for (const recipe of recipes) {
    const idea = ideaOf(recipe, input);
    const blocks = slotBlocks(recipe, slot, {
      ...{ byId, people, limits: NO_LIMITS },
    });
    if (idea.foods.length === 0) {
      continue;
    }
    if (blocks.length === 0) {
      found.push(idea);
    } else if (
      blocks.every(({ personId }) => personId) &&
      idea.lacking <= MOST_LACKING
    ) {
      hidden.push({ recipe, reasons: blocks });
    }
  }
  return { found: found.sort(compare), hidden };
}
