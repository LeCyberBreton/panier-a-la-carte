import { useState } from "react";

import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { Carrot, Volume2 } from "../../../ui/icons/index.js";
import { ForMeals } from "../ForMeals.jsx";
import { LineQuantity } from "../LineQuantity.jsx";
import { useRecipeTexts } from "../useRecipeTexts.js";
import partsStyles from "./Parts.module.css";
import stepStyles from "./Step.module.css";

function Ingredients({ recipe, entries, amount, onClose }) {
  const { t, ingredient } = useRecipeTexts(entries);
  return (
    <BottomSheet
      title={t("recipes.sheet.ingredients")}
      closable
      onClose={onClose}
    >
      <p>{t("recipes.cooking.forPeople", { count: amount.people })}</p>
      <ForMeals meals={amount.meals} />
      <ul className={partsStyles.list}>
        {recipe.lines.map((line) => (
          <li key={line.ingredientId} className={partsStyles.line}>
            <strong>{ingredient(line.ingredientId)}</strong>
            <LineQuantity
              line={line}
              people={amount.portions}
              servings={recipe.servings}
            />
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}

/**
 * Beside a step: hear it, where the phone has a voice that works offline,
 * and see the ingredients again.
 * @param {{recipe: object, entries: object[], amount: object, text: string,
 *   voice: object}} props The recipe, the ingredients that name its lines,
 *   for how many it is made, the step on show, and the voice.
 */
export function StepTools({ recipe, entries, amount, text, voice }) {
  const { t } = useRecipeTexts();
  const [open, setOpen] = useState(false);
  return (
    <div className={stepStyles.pair}>
      {voice.supported && (
        <Button
          icon={Volume2}
          onClick={() => (voice.speaking ? voice.stop() : voice.speak(text))}
        >
          {t(voice.speaking ? "recipes.cooking.hush" : "recipes.cooking.hear")}
        </Button>
      )}
      <Button icon={Carrot} onClick={() => setOpen(true)}>
        {t("recipes.sheet.ingredients")}
      </Button>
      {open && (
        <Ingredients
          {...{ recipe, entries, amount }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
