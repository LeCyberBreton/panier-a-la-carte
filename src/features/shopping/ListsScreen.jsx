import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { Button, ButtonLink } from "../../ui/components/Button.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { EmptyState } from "../../ui/components/EmptyState.jsx";
import { Plus, ScanQrCode, ShoppingBasket } from "../../ui/icons/index.js";
import { Lead } from "../../ui/components/Lead.jsx";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { ListRows } from "./ListRows.jsx";
import { useListItems } from "./useListItems.js";
import { useQuickList } from "./useQuickList.js";
import { useRemoval } from "./useRemoval.js";
import { useResource } from "./useResource.js";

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

// Receiving a list from another phone, then "New list", at the bottom within reach of the thumb (SIM-12): the main
// action until there is a list to shop with.
function NewList({ first, onCreate }) {
  const { t } = useTranslation();
  return (
    <Dock>
      <ButtonLink href="#/receive" icon={ScanQrCode} data-tour="lists-receive">
        {t("receive.title")}
      </ButtonLink>
      <Button
        variant={first ? "primary" : "secondary"}
        wide
        icon={Plus}
        onClick={onCreate}
        data-tour="lists-new"
      >
        {t("shopping.newListButton")}
      </Button>
    </Dock>
  );
}

/**
 * Every shopping list, and the way to create one (CRS-09). Closed lists are
 * kept apart (CRS-50).
 * @param {{shopping: object, tourEntry?: import("react").ReactNode}} props The
 *   repositories, and the entry of the guided tour.
 */
export function ListsScreen({ shopping, tourEntry }) {
  const { lists, items } = shopping;
  const { t } = useTranslation();
  const resource = useResource(useCallback(() => lists.all(), [lists]));
  const { value: all, loaded, error, run } = resource;
  const counts = useListItems(items, all);
  const { removed, remove, undo } = useRemoval(lists, run);
  const create = useQuickList(shopping, run);
  const isClosed = (list) => list.state === "closed";
  const open = all?.filter((list) => !isClosed(list)) ?? [];

  return (
    <>
      {tourEntry}
      <h1>{t("shopping.title")}</h1>
      <Lead>{t("shopping.lead")}</Lead>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && all.length === 0 && (
        <EmptyState icon={ShoppingBasket}>{t("shopping.empty")}</EmptyState>
      )}
      <ListRows
        lists={open}
        label={t("shopping.lists")}
        counts={counts}
        startable
        onRemove={remove}
      />
      <ClosedLists lists={all?.filter(isClosed) ?? []} onRemove={remove} />
      <UndoNotice
        message={removed && t("shopping.listRemoved", { name: removed.name })}
        action={t("shopping.undo")}
        onUndo={undo}
      />
      <NewList first={open.length === 0} onCreate={create} />
    </>
  );
}
