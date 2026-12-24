import { ReadyHead } from "../../../ui/components/ReadyHead.jsx";
import { useMenuTexts } from "../useMenuTexts.js";

/**
 * "Menus ready!", in place of the title of the week right after the first
 * day: for how many people, and which meals (A14).
 * @param {{planning: object}} props The planning of the week.
 */
export function MenusReady({ planning }) {
  const { t, list } = useMenuTexts();
  const { everyone, planned } = planning.value;
  const meals = planned.map((meal) =>
    t(`menus.first.meal.${meal}`).toLocaleLowerCase(),
  );
  return (
    <ReadyHead
      as="h1"
      title={t("menus.first.ready")}
      detail={t("menus.first.readyFor", {
        count: everyone.length,
        meals: list(meals),
      })}
    />
  );
}
