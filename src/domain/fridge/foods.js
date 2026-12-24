import { normalizeText } from "../ingredients/normalize.js";

// Several ingredients under one drawing (DIS-01): people say "cheese", not
// the name of each. A food alone in its group has a name in the plural.
const GROUPS = [
  ["carrot", "carrot"],
  ["potato", "potato"],
  ["egg", "egg"],
  [
    "cheese",
    ...["comte", "hard-cheese", "parmesan", "camembert"],
    ...["mozzarella", "feta", "aged-goat-cheese"],
  ],
  ["milk", "lactose-free-milk", "cow-milk"],
  ["butter", "butter"],
  ["spinach", "spinach"],
  ["chicken", "chicken-breast", "chicken-thigh"],
  [
    "fish",
    ...["cod-fillet", "salmon-fillet", "mackerel-fillet", "fresh-sardines"],
    ...["hake", "herring", "pollock", "trout", "tuna"],
  ],
  ["rice", "brown-rice", "risotto-rice"],
  ["ham", "cooked-ham"],
  ["lemon", "lemon"],
  ["leek", "leek", "leek-greens"],
  ["squash", "red-kuri-squash", "butternut"],
  ["pork", "pork-loin", "pork-shoulder", "pork-chop"],
  ["beef", "minced-beef", "braising-beef", "beef-steak"],
  ["lentils", "canned-lentils", "dry-green-lentils"],
  ["chickpeas", "canned-chickpeas", "dry-chickpeas"],
].map(([key, ...ids]) => ({ key, ids, grouped: true }));

/** How many foods are offered before the others are asked for. */
export const FIRST_FOODS = 12;

/**
 * The foods to tick (DIS-01): those that a recipe uses, the most common
 * first. The foods always in stock are left out, as they are never missing.
 * @param {object[]} recipes The recipes.
 * @param {string[]} pantry The foods always in stock (CRS-03).
 * @returns {{key: string, ids: string[], grouped: boolean}[]} The foods, each
 *   with the ingredients it stands for; those not grouped have the key of
 *   their only ingredient.
 */
export function fridgeFoods(recipes, pantry) {
  const used = new Set(
    recipes.flatMap(({ lines }) => lines.map((line) => line.ingredientId)),
  );
  pantry.forEach((id) => used.delete(id));
  const groups = GROUPS.filter(({ ids }) => ids.some((id) => used.has(id)));
  groups.forEach(({ ids }) => ids.forEach((id) => used.delete(id)));
  const alone = [...used].map((id) => ({ key: id, ids: [id], grouped: false }));
  return [...groups, ...alone];
}

/**
 * The foods whose name holds what is typed; accents do not matter.
 * @param {{name: string}[]} foods The foods, with their names.
 * @param {string} text What is typed.
 * @returns {object[]} Those found, all of them when nothing is typed.
 */
export function searchFoods(foods, text) {
  const wanted = normalizeText(text);
  return foods.filter(({ name }) => normalizeText(name).includes(wanted));
}
