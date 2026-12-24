import { useIngredientTexts } from "./ingredientTexts.js";
import styles from "./Ingredients.module.css";
import { citationOf } from "./sourceText.js";

function Fact({ label, children }) {
  return (
    <div className={styles.fact}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function allergensText(entry, t) {
  if (entry.allergens === null) {
    return t("ingredients.allergen.unknown");
  }
  return entry.allergens.length === 0
    ? t("ingredients.allergen.none")
    : entry.allergens.map((a) => t(`ingredients.allergen.${a}`)).join(", ");
}

function fatText(entry, texts) {
  const { t, format } = texts;
  const fat = entry.saturatedFat;
  if (!fat) {
    return t("ingredients.fat.unknown");
  }
  const value = t("ingredients.fat.value", {
    value: format.format(fat.gPer100g),
  });
  const from = t("ingredients.from", {
    source: citationOf(fat.source),
    date: fat.date,
  });
  return `${value} (${from})`;
}

/**
 * What an ingredient is, apart from its limits: the place in a store, the unit,
 * which weight to give (before cooking, cooked or drained), the allergens, the labels and the saturated fat.
 * @param {{entry: object}} props The ingredient.
 */
export function IngredientFacts({ entry }) {
  const texts = useIngredientTexts();
  const { t } = texts;
  const diets = entry.diets.map((diet) => t(`ingredients.diet.${diet}`));
  const weighed = texts.weighed(entry);
  return (
    <dl className={styles.facts}>
      <Fact label={t("ingredients.facts.aisle")}>
        {t(`aisle.${entry.aisle}`)}
      </Fact>
      <Fact label={t("ingredients.facts.unit")}>
        {t(`unitNames.${entry.unit}`)}
      </Fact>
      {weighed && <Fact label={t("ingredients.facts.weighed")}>{weighed}</Fact>}
      <Fact label={t("ingredients.facts.allergens")}>
        {allergensText(entry, t)}
      </Fact>
      <Fact label={t("ingredients.facts.diets")}>
        {diets.length ? diets.join(", ") : t("ingredients.diet.none")}
      </Fact>
      <Fact label={t("ingredients.facts.saturatedFat")}>
        {fatText(entry, texts)}
      </Fact>
    </dl>
  );
}
