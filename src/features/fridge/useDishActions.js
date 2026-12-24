import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useOnce } from "../../ui/useOnce.js";
import { addMissing, cookTonight } from "./fridgeActions.js";

/**
 * What the page of a dish does: put what is missing on a list, take it back,
 * and make the dish the dinner of today.
 * @param {{fridge: object, recipe: object, missing: object[],
 *   shopping: object, weeks: object,
 *   onCooked: (cooked: object) => void}} options What useFridge gives, the
 *   recipe, the items missing, the repositories, and what to do once it is
 *   the dinner.
 * @returns {{added: {name: string}|null, error: boolean, add: Function,
 *   undo: Function, cook: Function}} What was added, whether the last change
 *   failed, and the actions.
 */
export function useDishActions(options) {
  const { fridge, recipe, missing, shopping, weeks, onCooked } = options;
  const { t } = useTranslation();
  const [added, setAdded] = useState(null);
  const [error, setError] = useState(false);
  const attempt = async (change) => {
    try {
      await change();
      setError(false);
    } catch {
      setError(true);
    }
  };
  const add = useOnce(() =>
    attempt(async () => {
      const contents = missing.map(({ label, quantity, unit }) => ({
        ...{ label, quantity, unit },
      }));
      const name = t("shopping.quickName");
      setAdded(await addMissing(shopping, fridge.week, contents, name));
    }),
  );
  const undo = useOnce(() =>
    attempt(async () => {
      await added.undo();
      setAdded(null);
    }),
  );
  const cook = useOnce(() =>
    attempt(async () => {
      const { monday, index, day, dinner } = fridge;
      const { memberIds } = dinner;
      const choice = { monday, index, memberIds, recipeId: recipe.id };
      onCooked({ day, undo: await cookTonight(weeks, choice) });
    }),
  );
  return { added, error, add, undo, cook };
}
