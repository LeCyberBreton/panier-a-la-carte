import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { entryName } from "../../domain/ingredients/resolve.js";
import { today } from "../../domain/menus/today.js";
import { planListUpdate } from "../../domain/menus/listUpdate.js";
import { roundedQuantity, weekNeeds } from "../../domain/menus/weekShopping.js";
import { useResource } from "../shopping/useResource.js";

// What the week needs, as items of a list: name, rounded quantity, aisle.
function itemsOf(week, context, language, from) {
  const byRecipe = new Map(context.recipes.map((r) => [r.id, r]));
  return weekNeeds(week, { ...context, byRecipe, from })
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

// What to buy, and what is left out as always at home (CRS-03), unless the
// list already has it; the most common first.
function sorted(items, { pantry, listed }) {
  const kept = new Set(pantry);
  const has = (id) => listed.some((i) => i.fromWeek && i.ingredientId === id);
  const out = (i) => kept.has(i.ingredientId) && !has(i.ingredientId);
  return {
    toBuy: items.filter((i) => !out(i)),
    atHome: items
      .filter(out)
      .sort(
        (a, b) =>
          pantry.indexOf(a.ingredientId) - pantry.indexOf(b.ingredientId),
      ),
  };
}

/**
 * The shopping list of a week (MEN-30, MEN-31): the items the week needs, to
 * buy or always at home (CRS-03), the list already made from the week, and
 * what its update would change. The days already past when the list is made
 * do not count, then or later.
 * @param {{planning: object, settings: object, lists: object,
 *   items: object}} props The planning of the week and the repositories.
 * @returns {object} items, null until all is read, toBuy, atHome, from, plan,
 *   value {pantry, list, listed}, run.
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
  const { value } = stock;
  const from = value?.list ? (value.list.mealsFrom ?? null) : today();
  const language = i18n.resolvedLanguage;
  const read = useMemo(() => {
    if (!week || !context || !value) {
      return { items: null, plan: null };
    }
    const items = itemsOf(week, context, language, from);
    const parts = sorted(items, value);
    const plan = value.list ? planListUpdate(value.listed, parts.toBuy) : null;
    return { items, ...parts, plan };
  }, [week, context, value, language, from]);
  return { from, ...read, ...stock };
}
