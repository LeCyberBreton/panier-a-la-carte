import { hasChanges } from "../../domain/menus/listUpdate.js";
import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { ShoppingBasket } from "../../ui/icons/index.js";
import { useOnce } from "../../ui/useOnce.js";
import { useMenuTexts } from "./useMenuTexts.js";
import { makeList } from "./weekListActions.js";

// One tap makes the list and opens it (MEN-30).
function MakeList({ week, shopping, repositories }) {
  const { t, short } = useMenuTexts();
  const name = t("menus.listName", { date: short(week.startDate) });
  const make = useOnce(() =>
    shopping.run(() => makeList(repositories, week.id, name, shopping)),
  );
  return (
    <Button variant="primary" wide icon={ShoppingBasket} onClick={make}>
      {t("menus.makeList")}
    </Button>
  );
}

/**
 * The main action of a week that has something to buy: to make its shopping
 * list in one tap (MEN-30), to see it, or to see what changed since, before
 * it is updated (MEN-31, CRS-12).
 * @param {{week: object, shopping: object, repositories: {lists: object,
 *   items: object}}} props The week, what useWeekList gives, and the
 *   repositories.
 */
export function ListAction({ week, shopping, repositories }) {
  const { t } = useMenuTexts();
  const { list } = shopping.value;
  if (!list) {
    return <MakeList {...{ week, shopping, repositories }} />;
  }
  const changed = hasChanges(shopping.plan);
  return (
    <>
      {changed && <span role="status">{t("menus.listChanged")}</span>}
      <ButtonLink
        variant="primary"
        icon={ShoppingBasket}
        href={
          changed ? `#/menus/${week.startDate}/list` : `#/shopping/${list.id}`
        }
      >
        {t(changed ? "menus.toUpdateList" : "menus.seeList")}
      </ButtonLink>
    </>
  );
}
