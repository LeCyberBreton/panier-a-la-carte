import { useTranslation } from "react-i18next";

import { Icon } from "../../ui/Icon.jsx";
import { Card } from "../../ui/components/Card.jsx";
import {
  Check,
  ChevronRight,
  Clock,
  ShoppingBasket,
} from "../../ui/icons/index.js";
import { ItemImage } from "../shopping/ItemImage.jsx";
import styles from "./IdeaCard.module.css";

// The whole time of a dish, in hours and minutes.
function Time({ recipe }) {
  const { t } = useTranslation();
  const total = recipe.prepMinutes + recipe.cookMinutes;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const text = [
    hours > 0 && t("fridge.hours", { count: hours }),
    minutes > 0 && t("fridge.minutes", { count: minutes }),
  ];
  return (
    <span className={styles.time}>
      <Icon glyph={Clock} />
      {text.filter(Boolean).join(" ")}
    </span>
  );
}

// "You have everything", or what is missing: in words and with an icon.
function Missing({ lines, nameOf }) {
  const { t } = useTranslation();
  if (lines.length === 0) {
    return (
      <span className={`${styles.state} ${styles.complete}`}>
        <Icon glyph={Check} />
        {t("fridge.complete")}
      </span>
    );
  }
  const names = lines.map(({ ingredientId }) => nameOf(ingredientId));
  return (
    <span className={styles.state}>
      <Icon glyph={ShoppingBasket} />
      <span>
        {t("fridge.missing")} <strong>{names.join(", ")}</strong>
      </span>
    </span>
  );
}

/**
 * A dish to cook with what is left: what is missing, the foods it uses and
 * its time. The whole card opens it (ACC-01).
 * @param {{idea: object, nameOf: (id: string) => string}} props The dish, as
 *   fridgeIdeas gives it, and how to name an ingredient.
 */
export function IdeaCard({ idea, nameOf }) {
  const { recipe, missing, foods } = idea;
  return (
    <Card as="li" className={styles.card}>
      <a className={styles.idea} href={`#/fridge/dish/${recipe.id}`}>
        <span className={styles.dish}>{recipe.title}</span>
        <Icon glyph={ChevronRight} />
        <Missing lines={missing} nameOf={nameOf} />
        <span className={styles.foot}>
          <span className={styles.pictures}>
            {foods.map(({ key, name, aisle }) => (
              <ItemImage key={key} item={{ label: name, aisle }} size="s" />
            ))}
          </span>
          <Time recipe={recipe} />
        </span>
      </a>
    </Card>
  );
}
