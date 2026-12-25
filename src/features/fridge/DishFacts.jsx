import { useTranslation } from "react-i18next";

import { Lead } from "../../ui/components/Lead.jsx";
import { HowManyEat } from "../recipes/HowManyEat.jsx";

// Between the parts of a summary, in every language.
const SEPARATOR = " · ";

/**
 * For how many a dish is, and how long it takes. With nobody in the household,
 * the number is asked (DIS-06); what was put on a list for another number is
 * first taken back.
 * @param {{recipe: object, fridge: object, actions: object}} props The recipe,
 *   what useFridge gives, and what useDishActions gives.
 */
export function DishFacts({ recipe, fridge, actions }) {
  const { t } = useTranslation();
  const { dinner, eaters, setEaters } = fridge;
  const { length } = dinner.guests;
  const times = { prep: recipe.prepMinutes, cook: recipe.cookMinutes };
  const facts = [t("recipes.sheet.times", times)];
  if (length > 0) {
    facts.unshift(t("fridge.people", { count: length }));
  }
  const change = async (people) => {
    if (!actions.added || (await actions.undo())) {
      setEaters(people);
    }
  };
  return (
    <>
      <Lead>{facts.join(SEPARATOR)}</Lead>
      {length === 0 && <HowManyEat people={eaters} onPeople={change} />}
    </>
  );
}
