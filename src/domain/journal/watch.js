/**
 * The foods a person keeps "to watch" (J9, JRN-36) that a list of ingredients
 * holds, for each person who is concerned. It only signals: nothing is left
 * out because of it.
 * @param {object[]} people The people who count: the guests of a meal, say.
 * @param {string[]} ingredientIds The ingredients of a recipe.
 * @returns {{person: string, ingredientIds: string[]}[]} Those with at least
 *   one food to watch, by person name.
 */
export function watchedIn(people, ingredientIds) {
  const present = new Set(ingredientIds);
  return people
    .map((person) => ({
      person: person.name,
      ingredientIds: (person.watch ?? []).filter((id) => present.has(id)),
    }))
    .filter(({ ingredientIds: found }) => found.length > 0);
}

/**
 * The names of the people who watch each food, for the shopping list.
 * @param {object[]} people Everyone in the household.
 * @returns {Record<string, string[]>} The names, by ingredient identifier.
 */
export function watchersByFood(people) {
  const found = {};
  for (const person of people) {
    for (const id of person.watch ?? []) {
      found[id] = [...(found[id] ?? []), person.name];
    }
  }
  return found;
}
