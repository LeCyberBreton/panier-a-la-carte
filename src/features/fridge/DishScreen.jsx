import { useTranslation } from "react-i18next";

import { dishNeeds } from "../../domain/fridge/needs.js";
import { splitLines } from "../../domain/fridge/ideas.js";
import { mealAmount } from "../../domain/menus/mealAmount.js";
import { recipeAddress } from "../../domain/recipes/recipeAddress.js";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { Card } from "../../ui/components/Card.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { BookOpen, Moon, Plus } from "../../ui/icons/index.js";
import { DishLines } from "./DishLines.jsx";
import styles from "./Fridge.module.css";
import { Told } from "./Told.jsx";
import { useDishActions } from "./useDishActions.js";

// Between the parts of a summary, in every language.
const SEPARATOR = " · ";

// What to buy, and the way to put it on a list (DIS-04).
function Missing({ needs, added, onAdd, onUndo }) {
  const { t } = useTranslation();
  return (
    <Card as="section" className={styles.block}>
      <h2>{t("fridge.missingTitle")}</h2>
      <DishLines needs={needs} />
      {!added && (
        <Button wide icon={Plus} onClick={onAdd}>
          {t("fridge.addToList")}
        </Button>
      )}
      <Told
        message={added && t("fridge.added", { name: added.name })}
        onUndo={onUndo}
      />
    </Card>
  );
}

// What is at home: nothing counts how much, so it is to check.
function AtHome({ parts, complete, needsOf, nameOf }) {
  const { t } = useTranslation();
  const names = (lines) => lines.map((l) => nameOf(l.ingredientId)).join(", ");
  return (
    <Card as="section" className={styles.block}>
      <h2>{t(complete ? "fridge.complete" : "fridge.have")}</h2>
      <p>{t("fridge.checkEnough")}</p>
      <DishLines needs={needsOf(parts.used)} />
      {parts.atHome.length > 0 && (
        <p>{t("fridge.cupboard", { names: names(parts.atHome) })}</p>
      )}
      {parts.optional.length > 0 && (
        <p>{t("fridge.optional", { names: names(parts.optional) })}</p>
      )}
    </Card>
  );
}

// "Cook tonight"; only the way to the recipe when no dinner is planned.
function Cook({ recipe, fridge, onCook }) {
  const { t } = useTranslation();
  const { dinner, context } = fridge;
  const amount = mealAmount([dinner], 0, [...context.people.values()]);
  return (
    <Dock>
      {dinner.planned ? (
        <Button variant="primary" wide icon={Moon} onClick={onCook}>
          {t("fridge.cook")}
        </Button>
      ) : (
        <ButtonLink
          variant="primary"
          icon={BookOpen}
          href={recipeAddress(recipe.id, amount)}
        >
          {t("fridge.seeRecipe")}
        </ButtonLink>
      )}
    </Dock>
  );
}

/**
 * A dish chosen among the ideas: what is missing, what is at home, and the
 * way to make it the dinner of today.
 * @param {{fridge: object, foods: object[], recipe: object, shopping: object,
 *   weeks: object, onCooked: (cooked: object) => void}} props What useFridge
 *   gives, the foods ticked, the recipe, the repositories, and what to do once
 *   it is the dinner.
 */
export function DishScreen({ fridge, foods, recipe, ...rest }) {
  const { t } = useTranslation();
  const { context, dinner, pantry, nameOf, labelOf } = fridge;
  const parts = splitLines(recipe, foods, pantry);
  const needsOf = (lines) =>
    dishNeeds(lines, recipe, dinner.guests, context.people).map((need) => ({
      ...need,
      label: labelOf(need.ingredientId),
      aisle: context.byId.get(need.ingredientId)?.aisle ?? null,
    }));
  const missing = needsOf(parts.missing);
  const actions = useDishActions({ fridge, recipe, missing, ...rest });
  const people = dinner.guests.length || recipe.servings;
  const times = { prep: recipe.prepMinutes, cook: recipe.cookMinutes };
  const facts = [
    t("fridge.people", { count: people }),
    t("recipes.sheet.times", times),
  ];
  return (
    <>
      <BackLink href="#/fridge/ideas">{t("fridge.ideas")}</BackLink>
      <h1 className={styles.title}>{recipe.title}</h1>
      <Lead>{facts.join(SEPARATOR)}</Lead>
      {actions.error && <p role="alert">{t("shopping.error.save")}</p>}
      {missing.length > 0 && (
        <Missing
          needs={missing}
          added={actions.added}
          onAdd={actions.add}
          onUndo={actions.undo}
        />
      )}
      <AtHome complete={missing.length === 0} {...{ parts, needsOf, nameOf }} />
      {dinner.planned && dinner.dish && (
        <p>{t("fridge.replaces", { title: dinner.dish })}</p>
      )}
      <Cook recipe={recipe} fridge={fridge} onCook={actions.cook} />
    </>
  );
}
