import { ButtonLink } from "../../ui/components/Button.jsx";
import { LinkCard } from "../../ui/components/Card.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Fold } from "../../ui/components/Fold.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { Plus, Sparkles, UtensilsCrossed } from "../../ui/icons/index.js";
import styles from "./RecipeList.module.css";
import { useRecipeTexts } from "./useRecipeTexts.js";

/**
 * The title of the recipes and the entry of their tour. The search comes
 * right after (I4); a new recipe is the main action, at the bottom of the
 * screen (NewRecipe).
 * @param {{tourEntry: object|null}} props The entry of the tour.
 */
export function RecipesHeader({ tourEntry }) {
  const { t } = useRecipeTexts();
  return (
    <>
      {tourEntry}
      <h1>{t("recipes.title")}</h1>
      <Lead>{t("recipes.lead")}</Lead>
    </>
  );
}

/** The way to the dishes made with what is left at home (2.8). */
export function FridgeLink() {
  const { t } = useRecipeTexts();
  return (
    <LinkCard href="#/fridge" icon={UtensilsCrossed}>
      {t("fridge.entry")}
    </LinkCard>
  );
}

/**
 * The ways to ask the assistant for a recipe and to back them up, kept in
 * one fold under the search so that the screen starts with what is read
 * most (LIS-03, I4). `touring` holds it open while a tour points inside.
 * @param {{touring: boolean}} props Whether the tour of the screen runs.
 */
export function MoreRecipeActions({ touring }) {
  const { t } = useRecipeTexts();
  return (
    <Fold
      title={t("recipes.more")}
      summary={t("recipes.moreSummary")}
      level={2}
      forceOpen={touring}
      remember="recipes.more"
    >
      <div className={styles.entries}>
        <ButtonLink compact icon={Sparkles} href="#/recipes/assistant">
          {t("recipes.assistant.link")}
        </ButtonLink>
        <ButtonLink compact href="#/recipes/backup" data-tour="recipes-backup">
          {t("recipes.backup.link")}
        </ButtonLink>
      </div>
    </Fold>
  );
}

/**
 * "New recipe", the main action of the recipes, within reach of the thumb
 * (SIM-12). Placed last on the screen.
 */
export function NewRecipe() {
  const { t } = useRecipeTexts();
  return (
    <Dock>
      <ButtonLink
        variant="primary"
        icon={Plus}
        href="#/recipes/new"
        data-tour="recipes-add"
      >
        {t("recipes.new")}
      </ButtonLink>
    </Dock>
  );
}
