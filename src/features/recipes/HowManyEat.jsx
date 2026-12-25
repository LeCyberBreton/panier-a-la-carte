import { useTranslation } from "react-i18next";

import { PEOPLE } from "../../domain/recipes/portions.js";
import { Card } from "../../ui/components/Card.jsx";
import { Stepper } from "../../ui/components/Stepper.jsx";
import cards from "./RecipeList.module.css";

/**
 * For how many people a dish is made, with "−" and "+" (SIM-03).
 * @param {{people: number, onPeople: (people: number) => void,
 *   children?: import("react").ReactNode}} props The number, how to change it,
 *   and what is said under it.
 */
export function HowManyEat({ people, onPeople, children }) {
  const { t } = useTranslation();
  return (
    <Card as="section" className={cards.block}>
      <h2>{t("recipes.sheet.forHowMany")}</h2>
      <Stepper
        lessLabel={t("recipes.sheet.lessPeople")}
        moreLabel={t("recipes.sheet.morePeople")}
        onLess={() => onPeople(people - 1)}
        onMore={() => onPeople(people + 1)}
        atLeast={people <= PEOPLE.least}
        atMost={people >= PEOPLE.most}
      >
        {t("recipes.sheet.people", { count: people })}
      </Stepper>
      {children}
    </Card>
  );
}
