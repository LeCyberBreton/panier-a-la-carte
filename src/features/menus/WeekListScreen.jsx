import { BackLink } from "../../ui/components/BackLink.jsx";
import { ListAction } from "./ListAction.jsx";
import { useMenuPlanning } from "./useMenuPlanning.js";
import { useMenuTexts } from "./useMenuTexts.js";
import { useWeekList } from "./useWeekList.js";
import { WeekListUpdate } from "./WeekListUpdate.jsx";

// What the list of the week still asks for: to be updated, or to be made when
// it was deleted since.
function WeekList({ week, shopping, repositories }) {
  const { t } = useMenuTexts();
  if (shopping.value.list) {
    return <WeekListUpdate shopping={shopping} repositories={repositories} />;
  }
  if (shopping.items.length === 0) {
    return <p>{t("menus.listEmpty")}</p>;
  }
  return <ListAction {...{ week, shopping, repositories }} />;
}

/**
 * The update of the shopping list of a week after its menus changed
 * (MEN-31).
 * @param {{weeks: object, people: object, settings: object, recipes: object,
 *   ingredients: object, lists: object, items: object, monday: string}}
 *   props The repositories and the Monday of the week.
 */
export function WeekListScreen(props) {
  const { t, short } = useMenuTexts();
  const planning = useMenuPlanning(props);
  const shopping = useWeekList({ planning, ...props });
  const error = planning.error ?? shopping.error;
  return (
    <>
      <BackLink href={`#/menus/${props.monday}`}>
        {t("menus.backToWeek")}
      </BackLink>
      <h1>{t("menus.listTitle", { date: short(props.monday) })}</h1>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {planning.value && !planning.value.week && <p>{t("menus.noWeek")}</p>}
      {shopping.items && (
        <WeekList
          week={planning.value.week}
          shopping={shopping}
          repositories={props}
        />
      )}
    </>
  );
}
