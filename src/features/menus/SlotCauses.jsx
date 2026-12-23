import { slotCauses } from "../../domain/menus/slotCauses.js";
import { useIngredientTexts } from "../ingredients/ingredientTexts.js";
import { useMenuTexts } from "./useMenuTexts.js";

// The words of a detail: an allergen, a diet, an ingredient, a sub-group.
function useDetail(byId) {
  const { t } = useMenuTexts();
  const { name } = useIngredientTexts();
  return ({ code, detail }) => {
    if (code === "allergen") return t(`ingredients.allergen.${detail}`);
    if (code === "diet" || code === "dietUnknown")
      return t(`household.criteria.diet.${detail}`);
    if (code === "fodmap") return t(`ingredients.subgroup.${detail}`);
    if (code === "trigger" || code === "dislike") {
      const entry = byId.get(detail);
      return entry ? name(entry) : detail;
    }
    return "";
  };
}

/**
 * Why no recipe fits a slot, and what can be done (MEN-25): each reason with
 * the number of recipes it keeps away, the person it comes from, and what
 * it is about.
 * @param {{week: object, index: number, context: object}} props The week, the
 *   slot, and what the generation reads.
 */
export function SlotCauses({ week, index, context }) {
  const { t } = useMenuTexts();
  const detailOf = useDetail(context.byId);
  const causes = slotCauses(week, index, context).slice(0, 6);
  return (
    <section aria-label={t("menus.causes")}>
      <p>{t(causes.length ? "menus.causes" : "menus.noRecipe")}</p>
      <ul>
        {causes.map((cause) => (
          <li key={[cause.code, cause.personId, cause.detail].join("|")}>
            {t(`menus.cause.${cause.code}`, {
              count: cause.count,
              name: context.people.get(cause.personId)?.name,
              detail: detailOf(cause),
            })}
          </li>
        ))}
      </ul>
      <p>{t("menus.causesActions")}</p>
    </section>
  );
}
