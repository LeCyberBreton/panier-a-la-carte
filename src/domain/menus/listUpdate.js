// The list of a week brought up to date with its menus (MEN-31, CRS-10 to
// CRS-13): what to add, take out or change, shown before it is applied.
const keyOf = (item) => `${item.ingredientId}|${item.unit}`;
const bought = (item) => item.status !== "todo";
// A quantity changed by hand since the list was made (CRS-13).
const byHand = (item) =>
  item.weekQuantity !== null &&
  item.weekQuantity !== undefined &&
  item.quantity !== item.weekQuantity;

function groups(existing) {
  const found = new Map();
  for (const item of existing.filter((i) => i.fromWeek && i.ingredientId)) {
    found.set(keyOf(item), [...(found.get(keyOf(item)) ?? []), item]);
  }
  return found;
}

// One ingredient still wanted: change what is to buy, or add what is
// missing beside what was already bought (CRS-11).
function planOne(plan, want, items) {
  const done = items.filter(bought);
  const todo = items.find((item) => !bought(item));
  const had = done.reduce(
    (sum, i) => sum + (i.weekQuantity ?? i.quantity ?? 0),
    0,
  );
  const needed = want.quantity === null ? null : want.quantity - had;
  if (!todo) {
    if (needed === null ? done.length === 0 : needed > 0) {
      const add = { ...want, quantity: needed };
      (done.length > 0 ? plan.complement : plan.add).push(add);
    }
    return;
  }
  if (needed !== null && needed <= 0) {
    plan.remove.push({ item: todo, manual: byHand(todo) });
  } else if (needed !== todo.quantity) {
    plan.change.push({ item: todo, quantity: needed, manual: byHand(todo) });
  }
  if (JSON.stringify(todo.meals) !== JSON.stringify(want.meals)) {
    plan.meals.push({ item: todo, meals: want.meals });
  }
}

/**
 * Plans the update of a list made from a week. Items added by hand stay
 * (CRS-10); items already bought stay, and a larger quantity adds a
 * complement (CRS-11); a quantity changed by hand is marked, to be replaced
 * only if confirmed (CRS-13).
 * @param {object[]} existing The items of the list.
 * @param {object[]} wanted What the week needs now, as items to add.
 * @returns {{add: object[], complement: object[], remove: object[],
 *   change: object[], meals: object[]}} The plan; meals are updated without
 *   being shown.
 */
export function planListUpdate(existing, wanted) {
  const plan = { add: [], complement: [], remove: [], change: [], meals: [] };
  const found = groups(existing);
  for (const want of wanted) {
    planOne(plan, want, found.get(keyOf(want)) ?? []);
    found.delete(keyOf(want));
  }
  for (const items of found.values()) {
    for (const item of items.filter((i) => !bought(i))) {
      plan.remove.push({ item, manual: byHand(item) });
    }
  }
  return plan;
}

/** @returns {boolean} Whether a plan changes something that is shown. */
export const hasChanges = (plan) =>
  plan.add.length +
    plan.complement.length +
    plan.remove.length +
    plan.change.length >
  0;
