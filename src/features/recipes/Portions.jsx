import { Card } from "../../ui/components/Card.jsx";
import { ForMeals } from "./ForMeals.jsx";
import { HowManyEat } from "./HowManyEat.jsx";
import cards from "./RecipeList.module.css";
import { LineQuantity } from "./LineQuantity.jsx";
import styles from "./Recipes.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

// What the recipe takes for these people, each quantity in its unit.
function Lines({ recipe, entries, people }) {
  const { t, ingredient } = useRecipeTexts(entries);
  return (
    <ul className={styles.list} aria-label={t("recipes.sheet.ingredients")}>
      {recipe.lines.map((line) => (
        <li key={line.ingredientId} className={styles.line}>
          <span className={styles.name}>{ingredient(line.ingredientId)}</span>
          <LineQuantity {...{ line, people }} servings={recipe.servings} />
        </li>
      ))}
    </ul>
  );
}

/**
 * For how many people, with "−" and "+" (SIM-03), then what the recipe takes
 * for them: the quantities follow, from the servings it is written for.
 * @param {{recipe: object, entries: object[], amount: object,
 *   onPeople: (people: number) => void}} props The recipe, the ingredients
 *   that name its lines, for how many it is made, and how to change it.
 */
export function Portions({ recipe, entries, amount, onPeople }) {
  const { t } = useRecipeTexts();
  const { people, portions, meals } = amount;
  return (
    <>
      <HowManyEat people={people} onPeople={onPeople}>
        <ForMeals meals={meals} />
      </HowManyEat>
      <Card as="section" className={cards.block}>
        <h2>{t("recipes.sheet.ingredients")}</h2>
        <Lines recipe={recipe} entries={entries} people={portions} />
      </Card>
    </>
  );
}
