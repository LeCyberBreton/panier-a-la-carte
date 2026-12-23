import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { entryName } from "../../domain/ingredients/resolve.js";
import { planListUpdate } from "../../domain/menus/listUpdate.js";
import { roundedQuantity, weekNeeds } from "../../domain/menus/weekShopping.js";
import { useResource } from "../shopping/useResource.js";

// What the week needs, as items of a list: name, rounded quantity, aisle.
function itemsOf(week, context, language) {
  const byRecipe = new Map(context.recipes.map((r) => [r.id, r]));
  return weekNeeds(week, { ...context, byRecipe })
    .map((need) => {
      const entry = context.byId.get(need.ingredientId);
      return {
        ...need,
        label: entry ? entryName(entry, language) : need.ingredientId,
        quantity: roundedQuantity(need.quantity, need.unit),
        aisle: entry?.aisle ?? null,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label, language));
}

// What the update of the list would change: the foods always in stock stay
// aside, unless the list already has them.
function updateOf(items, { pantry, listed }) {
  const kept = new Set(pantry);
  const has = (id) => listed.some((i) => i.fromWeek && i.ingredientId === id);
  const wanted = items.filter(
    (i) => !kept.has(i.ingredientId) || has(i.ingredientId),
  );
  return planListUpdate(listed, wanted);
}

/**
 * The shopping list of a week (MEN-30, MEN-31): the items the week needs,
 * those always in stock (CRS-03), the list already made from the week, and
 * what its update would change.
 * @param {{planning: object, settings: object, lists: object,
 *   items: object}} props The planning of the week and the repositories.
 * @returns {object} items, plan, value {pantry, list, listed}, run.
 */
export function useWeekList({ planning, settings, lists, items: repository }) {
  const { i18n } = useTranslation();
  const weekId = planning.value?.week?.id ?? null;
  const load = useCallback(async () => {
    const pantry = await settings.getPantry();
    const list = weekId ? await lists.ofWeek(weekId) : null;
    const listed = list ? await repository.ofList(list.id) : [];
    return { pantry, list, listed };
  }, [settings, lists, repository, weekId]);
  const stock = useResource(load);
  const { context } = planning;
  const week = planning.value?.week;
  const items = useMemo(
    () =>
      week && context ? itemsOf(week, context, i18n.resolvedLanguage) : null,
    [week, context, i18n.resolvedLanguage],
  );
  const plan = useMemo(
    () => (items && stock.value?.list ? updateOf(items, stock.value) : null),
    [items, stock.value],
  );
  return { items, plan, ...stock };
}
