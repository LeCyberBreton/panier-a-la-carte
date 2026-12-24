import { alternatives } from "../../domain/menus/alternatives.js";
import { Card } from "../../ui/components/Card.jsx";
import styles from "./Slot.module.css";
import { SlotCauses } from "./SlotCauses.jsx";
import { SlotWith } from "./SlotWith.jsx";
import { useMenuTexts } from "./useMenuTexts.js";

// The whole line chooses the dish.
function Idea({ title, onClick }) {
  const { t } = useMenuTexts();
  return (
    <button
      type="button"
      className={styles.idea}
      aria-label={t("menus.choose", { title })}
      onClick={onClick}
    >
      <span>{title}</span>
      <span className={styles.choose}>{t("menus.chooseShort")}</span>
    </button>
  );
}

/**
 * Three dishes that fit, one touch each (MEN-22, A15), or why none does when
 * the meal is empty (MEN-25).
 * @param {{planning: object, index: number,
 *   onChoose: (recipeId: string) => void}} props The planning of the week,
 *   the slot, and what to do with the dish chosen.
 */
export function SlotIdeas({ planning, index, onChoose }) {
  const { t } = useMenuTexts();
  const { value, context } = planning;
  const { week } = value;
  const slot = week.slots[index];
  if (!context) {
    return null;
  }
  const found = alternatives(week, index, context);
  const title = t(slot.recipeId ? "menus.others" : "menus.chooseDish");
  const also = !slot.recipeId && (
    <SlotWith slots={week.slots} index={index} byId={context.byId} />
  );
  if (found.length === 0) {
    return slot.recipeId ? null : (
      <Card className={styles.card}>
        {also}
        <SlotCauses week={week} index={index} context={context} />
      </Card>
    );
  }
  return (
    <Card as="section" className={styles.card}>
      <h2 className={styles.title}>{title}</h2>
      {also}
      <ul className={styles.ideas} aria-label={title}>
        {found.map((recipe) => (
          <li key={recipe.id}>
            <Idea title={recipe.title} onClick={() => onChoose(recipe.id)} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
