import { useEffect, useState } from "react";

/**
 * The items of each list, read once the lists are known, so that every list
 * can say what is left to buy (SIM-04). Until then, and if a read fails, no
 * list shows a count: the lists stay usable.
 * @param {object|undefined} items The item repository.
 * @param {object[]|null} lists The lists.
 * @returns {Object<string, object[]>|null} The items by list.
 */
export function useListItems(items, lists) {
  const [byList, setByList] = useState(null);
  useEffect(() => {
    let current = true;
    if (!items || !lists) {
      return undefined;
    }
    Promise.all(lists.map((list) => items.ofList(list.id))).then(
      (found) => {
        if (current) {
          setByList(Object.fromEntries(lists.map((l, i) => [l.id, found[i]])));
        }
      },
      () => current && setByList(null),
    );
    return () => {
      current = false;
    };
  }, [items, lists]);
  return byList;
}
