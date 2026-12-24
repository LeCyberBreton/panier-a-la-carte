/**
 * The list that "Make a list without menus" opens, with no name to type
 * (P12): one of its own still empty, so that a tap for nothing leaves none
 * behind, else a new one, whose name tells it from the others.
 * @param {object[]} lists The lists, oldest first.
 * @param {(id: string) => boolean} isEmpty Whether a list has no item.
 * @param {string} name The usual name, "My list".
 * @returns {{list: object|null, name: string}} The list to open again, or
 *   null and the name of the one to create.
 */
export function quickList(lists, isEmpty, name) {
  const own = (list) =>
    list.name === name ||
    (list.name.startsWith(`${name} `) &&
      /^\d+$/.test(list.name.slice(name.length + 1)));
  const found = lists.find(
    (list) =>
      list.state === "open" && !list.weekId && own(list) && isEmpty(list.id),
  );
  if (found) {
    return { list: found, name: found.name };
  }
  const taken = new Set(lists.map((list) => list.name));
  let free = name;
  for (let count = 2; taken.has(free); count += 1) {
    free = `${name} ${count}`;
  }
  return { list: null, name: free };
}
