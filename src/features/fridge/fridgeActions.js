import { splitByPurchase } from "../../domain/shopping/purchase.js";
import { quickList } from "../../domain/shopping/quickList.js";
import { asAsked } from "../shopping/shopUnits.js";
import { createAddActions } from "../shopping/add/addActions.js";

const isOpen = ({ state }) => state === "open";

// Where missing foods go: the open list of the week, else the last list
// without menus still to buy, else one made for them.
async function targetList({ lists, items }, week, name) {
  const ofWeek = week ? await lists.ofWeek(week.id) : null;
  if (ofWeek && isOpen(ofWeek)) {
    return ofWeek;
  }
  const all = await lists.all();
  const open = all.filter(isOpen);
  const held = await Promise.all(open.map(({ id }) => items.ofList(id)));
  const free = open.findLast(
    ({ weekId }, i) => !weekId && splitByPurchase(held[i]).toTake.length > 0,
  );
  if (free) {
    return free;
  }
  const empty = new Set(
    open.filter((_list, i) => held[i].length === 0).map(({ id }) => id),
  );
  const found = quickList(all, (id) => empty.has(id), name);
  return found.list ?? lists.create(found.name);
}

/**
 * Puts what a dish is missing on a list (DIS-04), as items added by hand: an
 * update of the list of the week leaves them there (CRS-10).
 * @param {object} shopping The repositories.
 * @param {object|null} week The week of today, if it is prepared.
 * @param {{label: string, quantity: number, unit: string}[]} contents The
 *   items.
 * @param {string} name The name of a new list.
 * @returns {Promise<{name: string, undo: () => Promise<void>}>} The list used,
 *   and the way back.
 */
export async function addMissing(shopping, week, contents, name) {
  const list = await targetList(shopping, week, name);
  const { undo } = await createAddActions(shopping, list.id, null).addAll(
    contents.map((content) => asAsked(content)),
  );
  return { name: list.name, undo };
}

/**
 * Makes a dish the dinner of today, cooked with what is at home: the list of
 * the week does not buy it. The week is prepared if it was not.
 * @param {object} weeks The repository of the weeks.
 * @param {{monday: string, index: number, memberIds: string[],
 *   recipeId: string}} choice The week, the slot of the dinner, the members of
 *   the household, and the recipe.
 * @returns {Promise<() => Promise<void>>} The way back; it does nothing once
 *   the dinner is another one.
 */
export async function cookTonight(weeks, choice) {
  const { monday, index, memberIds, recipeId } = choice;
  const week =
    (await weeks.forMonday(monday)) ?? (await weeks.create(monday, memberIds));
  const { freeText, leftovers, atHand, state, ...before } = week.slots[index];
  await weeks.setSlot(week.id, index, {
    ...{ recipeId, state: "proposed", freeText: "" },
    ...{ leftovers: null, atHand: recipeId },
  });
  const old = {
    ...{ recipeId: before.recipeId ?? null, state, freeText },
    ...{ leftovers: leftovers ?? null, atHand: atHand ?? null },
  };
  return () =>
    weeks.setSlot(week.id, index, (saved) =>
      saved.recipeId === recipeId ? old : {},
    );
}
