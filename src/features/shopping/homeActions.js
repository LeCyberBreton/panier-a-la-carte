/**
 * The foods the week needs that are not on its list, as always at home.
 * @param {{atHome?: object[]}} list The list.
 * @param {{ingredientId: string|null}[]} items Its items.
 * @returns {object[]} The foods left out.
 */
export function leftOut(list, items) {
  const listed = new Set(items.map(({ ingredientId }) => ingredientId));
  const foods = list.atHome ?? [];
  return foods.filter(({ ingredientId }) => !listed.has(ingredientId));
}

/**
 * What is done with the foods always at home, which the list of a week leaves
 * out (CRS-03).
 * @param {{items: object, lists: object,
 *   setInPantry: (id: string, on: boolean) => Promise<unknown>}} shopping The
 *   repositories.
 * @param {string} listId The list.
 */
export function createHomeActions({ items, lists, setInPantry }, listId) {
  return {
    /** Adds a food left out, as the week needs it. */
    add: (food) =>
      items.add(listId, {
        ...food,
        fromWeek: true,
        weekQuantity: food.quantity,
      }),

    /** Whether marking an item as always at home takes it off the list. */
    leaves: (item, on) => on && item.fromWeek && item.status === "todo",

    /** Marks an item as always at home, or not, and says it on the list. */
    async mark(item, on) {
      await setInPantry(item.ingredientId, on);
      if (!this.leaves(item, on)) {
        return;
      }
      const { label, quantity, unit, aisle, ingredientId, meals } = item;
      const { atHome = [] } = await lists.get(listId);
      const others = atHome.filter((f) => f.ingredientId !== ingredientId);
      const food = { label, quantity, unit, aisle, ingredientId, meals };
      await lists.setAtHome(listId, [...others, food]);
    },
  };
}
