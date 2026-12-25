import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { fridgeFoods } from "../../domain/fridge/foods.js";
import { entryName } from "../../domain/ingredients/resolve.js";
import { servedRecipeId } from "../../domain/menus/leftovers.js";
import { today } from "../../domain/menus/today.js";
import { slotOf } from "../../domain/menus/week.js";
import { useMenuPlanning } from "../menus/useMenuPlanning.js";

import { useResource } from "../shopping/useResource.js";

const capital = (text, language) =>
  text.charAt(0).toLocaleUpperCase(language) + text.slice(1);

// The names of the ingredients and of the foods to tick.
function useNames(byId) {
  const { t, i18n } = useTranslation();
  return useMemo(() => {
    const language = i18n.resolvedLanguage;
    const nameOf = (id) => {
      const entry = byId?.get(id);
      return entry ? entryName(entry, language) : id;
    };
    const labelOf = (id) => capital(nameOf(id), language);
    const named = (food) => ({
      ...food,
      name: food.grouped ? t(`fridge.food.${food.key}`) : labelOf(food.key),
      aisle: byId?.get(food.ids[0])?.aisle ?? null,
    });
    return { language, nameOf, labelOf, named };
  }, [byId, t, i18n.resolvedLanguage]);
}

// How many eat until it is told, as on the first day (A14).
const FIRST_PEOPLE = 2;

// How many eat when nobody is in the household (DIS-06): what was just told,
// else what was told last time.
function useEaters(settings, saved, dinner) {
  const [told, setTold] = useState(null);
  const eaters = told ?? saved ?? FIRST_PEOPLE;
  const keepEaters = async () => {
    if (dinner.guests.length === 0) {
      await settings.setFridgePeople(eaters);
    }
  };
  return { eaters, setEaters: setTold, keepEaters };
}

// The dinner of today: who eats, and the dish it would replace.
function dinnerOf({ value, recipeOf }, index) {
  const { week, everyone, planned } = value;
  const slot = week?.slots[index];
  const members = everyone.filter(({ kind }) => kind === "member");
  const known = new Set(everyone.map(({ id }) => id));
  const invited = (slot?.guests ?? []).filter((id) => known.has(id));
  const memberIds = members.map(({ id }) => id);
  const served = week && recipeOf(servedRecipeId(week.slots, index));
  return {
    memberIds,
    guests: invited.length > 0 ? invited : memberIds,
    planned: planned.includes("dinner"),
    dish: served?.title ?? (slot?.freeText || null),
  };
}

/**
 * All that cooking with what is left needs (2.8): the foods to tick with
 * their names, those ticked last time, the recipes, and the dinner of today.
 * @param {object} repositories The repositories of the menus.
 * @returns {{ready: boolean, error: string|null, foods: object[],
 *   saved: string[], pantry: string[], context: object|null,
 *   week: object|null, dinner: object|null, eaters: number,
 *   setEaters: (people: number) => void, keepEaters: () => Promise<void>, day: string, monday: string,
 *   index: number, nameOf: (id: string) => string,
 *   labelOf: (id: string) => string, run: Function}} `ready`
 *   once everything is read; `eaters` is how many eat when nobody is in the
 *   household, kept once the dish is chosen (DIS-06); labelOf is nameOf with a capital.
 */
export function useFridge(repositories) {
  const { settings } = repositories;
  const day = today();
  const { monday, index } = slotOf(day, "dinner");
  const planning = useMenuPlanning({ ...repositories, monday });
  const { value, context } = planning;
  const load = useCallback(async () => {
    const [pantry, saved] = await Promise.all([
      settings.getPantry(),
      settings.getFridgeFoods(),
    ]);
    return { pantry, saved };
  }, [settings]);
  const kept = useResource(load);
  const { language, nameOf, labelOf, named } = useNames(context?.byId);
  const foods = useMemo(() => {
    if (!context || !kept.value) return [];
    const all = fridgeFoods(context.recipes, kept.value.pantry).map(named);
    const alone = all.filter(({ grouped }) => !grouped);
    alone.sort((a, b) => a.name.localeCompare(b.name, language));
    return [...all.filter(({ grouped }) => grouped), ...alone];
  }, [context, kept.value, named, language]);
  const dinner = context ? dinnerOf(planning, index) : null;
  const eaters = useEaters(settings, value?.eaters, dinner);
  return {
    ...{ day, monday, index, context, foods, nameOf, labelOf, dinner },
    ...eaters,
    ready: Boolean(context && kept.value),
    error: planning.error ?? kept.error,
    saved: kept.value?.saved ?? [],
    pantry: kept.value?.pantry ?? [],
    week: value?.week ?? null,
    run: planning.run,
  };
}
