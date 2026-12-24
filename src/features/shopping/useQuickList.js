import { useTranslation } from "react-i18next";

import { quickList } from "../../domain/shopping/quickList.js";
import { useOnce } from "../../ui/useOnce.js";

// The lists that hold no item.
async function emptyOnes(items, lists) {
  const found = await Promise.all(lists.map(({ id }) => items.ofList(id)));
  return new Set(
    lists.filter((_list, i) => found[i].length === 0).map(({ id }) => id),
  );
}

/**
 * A list in one tap, with no name to type: it opens where items are added,
 * ready for its first ones (P12). It can be renamed later.
 * @param {{lists: object, items: object}} shopping The repositories.
 * @param {(change: () => Promise<unknown>) => Promise<boolean>} run How to
 *   change the data.
 * @returns {() => Promise<void>} What the tap does.
 */
export function useQuickList({ lists, items }, run) {
  const { t } = useTranslation();
  return useOnce(async () => {
    let id = null;
    const kept = await run(async () => {
      const all = await lists.all();
      const open = all.filter(({ state }) => state === "open");
      const empty = await emptyOnes(items, open);
      const found = quickList(
        all,
        (list) => empty.has(list),
        t("shopping.quickName"),
      );
      id = (found.list ?? (await lists.create(found.name))).id;
    });
    if (kept && id) {
      window.location.hash = `#/shopping/${id}/add`;
    }
  });
}
