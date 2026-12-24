// What an item of the list of a week holds; the quantity of the week is
// kept apart, to tell a quantity changed by hand (CRS-13).
const content = (item) => ({
  label: item.label,
  quantity: item.quantity,
  weekQuantity: item.quantity,
  unit: item.unit,
  aisle: item.aisle,
  ingredientId: item.ingredientId,
  meals: item.meals,
  fromWeek: true,
});

// A food left out as always at home, as the list keeps it (CRS-03).
const leftOut = ({ label, quantity, unit, aisle, ingredientId, meals }) => ({
  ...{ label, quantity, unit, aisle, ingredientId, meals },
});

/**
 * Makes the list of a week (MEN-30), then opens it, said to be ready (A14).
 * @param {{lists: object, items: object}} repositories The repositories.
 * @param {string} weekId The week.
 * @param {string} name The name of the list.
 * @param {{toBuy: object[], atHome: object[], from: string}} needs What to
 *   buy, what is always at home, and the first day that counts.
 */
export async function makeList(
  { lists, items: repository },
  weekId,
  name,
  { toBuy, atHome, from },
) {
  const list = await lists.create(name, weekId, {
    mealsFrom: from,
    atHome: atHome.map(leftOut),
  });
  for (const item of toBuy) {
    await repository.add(list.id, content(item));
  }
  window.location.hash = `#/shopping/${list.id}/ready`;
}

/**
 * Applies the update of the list of a week (MEN-31): what is changed by
 * hand only if confirmed (CRS-13).
 * @param {{lists: object, items: object}} repositories The repositories.
 * @param {string} listId The list.
 * @param {{plan: object, atHome: object[]}} needs The plan of planListUpdate,
 *   and what is always at home.
 * @param {Set<string>} confirmed The items changed by hand to replace.
 */
export async function applyUpdate(
  { lists, items: repository },
  listId,
  { plan, atHome },
  confirmed,
) {
  const allowed = ({ item, manual }) => !manual || confirmed.has(item.id);
  for (const item of [...plan.add, ...plan.complement]) {
    await repository.add(listId, content(item));
  }
  for (const { item } of plan.remove.filter(allowed)) {
    await repository.remove(item.id);
  }
  for (const { item, quantity } of plan.change.filter(allowed)) {
    await repository.update(item.id, { quantity, weekQuantity: quantity });
  }
  for (const { item, meals } of plan.meals) {
    await repository.update(item.id, { meals });
  }
  await lists.setAtHome(listId, atHome.map(leftOut));
}
