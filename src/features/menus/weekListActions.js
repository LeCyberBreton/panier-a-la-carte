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

/**
 * Makes the list of a week (MEN-30), then opens it.
 * @param {{lists: object, items: object}} repositories The repositories.
 * @param {object} week The week.
 * @param {string} name The name of the list.
 * @param {object[]} items What to buy.
 */
export async function makeList(
  { lists, items: repository },
  week,
  name,
  items,
) {
  const list = await lists.create(name, week.id);
  for (const item of items) {
    await repository.add(list.id, content(item));
  }
  window.location.hash = `#/shopping/${list.id}`;
}

/**
 * Applies the update of the list of a week (MEN-31): what is changed by
 * hand only if confirmed (CRS-13).
 * @param {object} repository The repository of the items.
 * @param {string} listId The list.
 * @param {object} plan The plan of planListUpdate.
 * @param {Set<string>} confirmed The items changed by hand to replace.
 */
export async function applyUpdate(repository, listId, plan, confirmed) {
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
}
