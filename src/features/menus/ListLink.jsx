import { hasChanges } from "../../domain/menus/listUpdate.js";
import { ButtonLink } from "../../ui/components/Button.jsx";
import { ShoppingBasket } from "../../ui/icons/index.js";
import styles from "./Menus.module.css";
import { useMenuTexts } from "./useMenuTexts.js";
import { useWeekList } from "./useWeekList.js";

/**
 * The way to the shopping list of a week: to make it (MEN-30), to see it,
 * or to update it once the menus changed (MEN-31). Once every meal is
 * chosen, it is the main action of the week (SIM-12); before, it waits among
 * the other actions, unless the list is to update (P10).
 * @param {{planning: object, settings: object, lists: object,
 *   items: object, primary?: boolean, when?: "changed"|"unchanged"}} props
 *   The planning of the week, the repositories, whether it is the main
 *   action, and whether it shows only when the list is, or is not, to update.
 */
export function ListLink(props) {
  const { t } = useMenuTexts();
  const shopping = useWeekList(props);
  const { week } = props.planning.value;
  const list = shopping.value?.list;
  const changed = Boolean(list && shopping.plan && hasChanges(shopping.plan));
  let label = t("menus.makeList");
  if (list) label = t(changed ? "menus.toUpdateList" : "menus.seeList");
  if (props.when && (props.when === "changed") !== changed) {
    return null;
  }
  return (
    <div className={styles.actions} data-tour="menus-list">
      {changed && <span role="status">{t("menus.listChanged")} </span>}
      <ButtonLink
        variant={props.primary ? "primary" : "secondary"}
        compact={!props.primary}
        icon={ShoppingBasket}
        href={`#/menus/${week.startDate}/list`}
      >
        {label}
      </ButtonLink>
    </div>
  );
}
