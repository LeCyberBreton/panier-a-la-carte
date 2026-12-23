import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "../../ui/components/Button.jsx";
import { LinkCard } from "../../ui/components/Card.jsx";
import { EmptyState } from "../../ui/components/EmptyState.jsx";
import {
  AisleVegetables,
  Download,
  ShoppingBasket,
  TrendingDown,
} from "../../ui/icons/index.js";
import { Lead } from "../../ui/components/Lead.jsx";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { ListRows } from "./ListRows.jsx";
import { TripDone } from "./TripDone.jsx";
import { useListItems } from "./useListItems.js";
import { NewList } from "./NewList.jsx";
import { useRemoval } from "./useRemoval.js";
import { useResource } from "./useResource.js";

// The trip that has just ended, if any, and the way back to it.
function LastTrip({ trip, shopping, run }) {
  const { done, setDone } = trip;
  const undo = async () => {
    if (await run(done.undo)) {
      setDone(null);
    }
  };
  return done && <TripDone done={done} shopping={shopping} onUndo={undo} />;
}

// The screens reached from here: prices, ingredients, a received list.
function Entries() {
  const { t } = useTranslation();
  return (
    <>
      <LinkCard href="#/prices" icon={TrendingDown} data-tour="lists-prices">
        {t("catalogue.title")}
      </LinkCard>
      <LinkCard href="#/ingredients" icon={AisleVegetables}>
        {t("ingredients.title")}
      </LinkCard>
      <ButtonLink href="#/receive" icon={Download} data-tour="lists-receive">
        {t("receive.enter")}
      </ButtonLink>
    </>
  );
}

function ClosedLists({ lists, onRemove }) {
  const { t } = useTranslation();
  if (lists.length === 0) {
    return null;
  }
  const label = t("shopping.closedLists");
  return (
    <>
      <h2>{label}</h2>
      <ListRows lists={lists} label={label} onRemove={onRemove} />
    </>
  );
}

// A new list opens at once where items are added, ready for its first items (P12).
const openNew = (lists, run) => async (name) => {
  let created = null;
  const kept = await run(async () => {
    created = await lists.create(name);
  });
  if (kept && created) {
    window.location.hash = `#/shopping/${created.id}/add`;
  }
};

/**
 * Every shopping list, and the way to create one (CRS-09). Closed lists are
 * kept apart (CRS-50).
 * @param {{shopping: object, trip: {done: object|null,
 *   setDone: (done: object|null) => void},
 *   tourEntry?: import("react").ReactNode}} props The repositories, the trip
 *   that has just ended if any, and the entry of the guided tour.
 */
export function ListsScreen({ shopping, trip, tourEntry }) {
  const { lists, items } = shopping;
  const { t } = useTranslation();
  const resource = useResource(useCallback(() => lists.all(), [lists]));
  const { value: all, loaded, error, run } = resource;
  const counts = useListItems(items, all);
  const { removed, remove, undo } = useRemoval(lists, run);
  const isClosed = (list) => list.state === "closed";

  return (
    <>
      {tourEntry}
      <h1>{t("shopping.title")}</h1>
      <Lead>{t("shopping.lead")}</Lead>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      <LastTrip {...{ trip, shopping, run }} />
      {loaded && all.length === 0 && (
        <EmptyState icon={ShoppingBasket}>{t("shopping.empty")}</EmptyState>
      )}
      <ListRows
        lists={all?.filter((list) => !isClosed(list)) ?? []}
        label={t("shopping.lists")}
        counts={counts}
        onRemove={remove}
      />
      <Entries />
      <ClosedLists lists={all?.filter(isClosed) ?? []} onRemove={remove} />
      <UndoNotice
        message={removed && t("shopping.listRemoved", { name: removed.name })}
        action={t("shopping.undo")}
        onUndo={undo}
      />
      <NewList onCreate={openNew(lists, run)} />
    </>
  );
}
