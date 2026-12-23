import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import { useMenuTexts } from "./useMenuTexts.js";

// The words of a reason: its guest, and its allergen, diet, food or
// sub-group.
function useReasonText(context) {
  const { t } = useMenuTexts();
  const { name } = useIngredientTexts();
  const food = (id) => {
    const entry = context.byId.get(id);
    return entry ? name(entry) : id;
  };
  return (reason) => {
    let detail = "";
    if (reason.allergen) detail = t(`ingredients.allergen.${reason.allergen}`);
    if (reason.diet) detail = t(`household.criteria.diet.${reason.diet}`);
    if (reason.subgroup) detail = t(`ingredients.subgroup.${reason.subgroup}`);
    if (reason.ingredientId) detail = food(reason.ingredientId);
    return t(`menus.check.${reason.code}`, {
      name: context.people.get(reason.personId)?.name,
      detail,
    });
  };
}

const keyOf = (reason) =>
  [
    reason.code,
    reason.personId,
    reason.allergen ?? reason.diet ?? reason.ingredientId ?? reason.subgroup,
  ].join("|");

/**
 * Reasons said in words, each with its guest (FOY-27).
 * @param {{reasons: object[], context: object, label?: string}} props The
 *   reasons, the people and ingredients, and the name of the list.
 */
export function CheckList({ reasons, context, label }) {
  const text = useReasonText(context);
  if (reasons.length === 0) {
    return null;
  }
  return (
    <ul aria-label={label}>
      {reasons.map((reason) => (
        <li key={keyOf(reason)}>{text(reason)}</li>
      ))}
    </ul>
  );
}
