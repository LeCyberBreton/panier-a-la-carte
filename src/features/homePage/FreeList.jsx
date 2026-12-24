import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { splitByPurchase } from "../../domain/shopping/purchase.js";
import { Button } from "../../ui/components/Button.jsx";
import { LinkCard } from "../../ui/components/Card.jsx";
import { Plus, ShoppingBasket } from "../../ui/icons/index.js";
import { useListItems } from "../shopping/useListItems.js";
import { useQuickList } from "../shopping/useQuickList.js";
import { useResource } from "../shopping/useResource.js";

const toBuy = (items) => splitByPurchase(items ?? []).toTake.length;

// The last list made without menus that still has something to buy.
function lastFree(lists, counts) {
  return lists?.findLast(
    ({ id, state, weekId }) =>
      state === "open" && !weekId && toBuy(counts?.[id]) > 0,
  );
}

/**
 * Shopping without menus, always at hand (A13): the list under way, if any,
 * and a new one in one tap.
 * @param {{shopping: object}} props The repositories.
 */
export function FreeList({ shopping }) {
  const { t } = useTranslation();
  const { lists, items } = shopping;
  const resource = useResource(useCallback(() => lists.all(), [lists]));
  const counts = useListItems(items, resource.value);
  const list = lastFree(resource.value, counts);
  const start = useQuickList(shopping, resource.run);
  return (
    <>
      {resource.error && (
        <p role="alert">{t(`shopping.error.${resource.error}`)}</p>
      )}
      {list && (
        <LinkCard
          href={`#/shopping/${list.id}`}
          icon={ShoppingBasket}
          detail={t("shopping.left", { count: toBuy(counts[list.id]) })}
        >
          {list.name}
        </LinkCard>
      )}
      <Button wide icon={Plus} onClick={start} data-tour="home-free">
        {t("home.freeList")}
      </Button>
    </>
  );
}
