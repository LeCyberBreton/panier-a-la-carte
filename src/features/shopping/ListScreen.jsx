import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "../../ui/components/Button.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { ShoppingCart } from "../../ui/icons/index.js";
import { ShareList } from "../sharing/ShareList.jsx";
import { ClosedItems } from "./ClosedItems.jsx";
import { ListItems } from "./ListItems.jsx";
import { ListProgress } from "./ListProgress.jsx";
import { ListOptions } from "./ListOptions.jsx";
import { ListTitle } from "./ListTitle.jsx";
import styles from "./Shopping.module.css";
import { StoreFilter } from "./StoreFilter.jsx";
import { useList } from "./useList.js";

// The way to the store: for an open list with something to buy (I5).
function StoreModeLink({ listId, store, items, closed }) {
  const { t } = useTranslation();
  if (closed || items.length === 0) {
    return null;
  }
  const place = store ? `/${store.id}` : "";
  return (
    <Dock>
      <ButtonLink
        variant="primary"
        icon={ShoppingCart}
        data-tour="shopping-store-mode"
        href={`#/shopping/${listId}/store${place}`}
      >
        {t("inStore.enter")}
      </ButtonLink>
    </Dock>
  );
}

// What an open list shows: its progress, the store choice and the items; the
// way to the store waits at the bottom (SIM-12).
function OpenList({
  shopping,
  listId,
  value,
  run,
  store,
  setStoreId,
  storeId,
}) {
  const { t } = useTranslation();
  const { items, stores } = value;
  return (
    <>
      <Lead>{t("shopping.listLead")}</Lead>
      <ListProgress items={items} />
      <StoreFilter stores={stores} storeId={storeId} onChange={setStoreId} />
      <ListItems
        listId={listId}
        items={items}
        stores={stores}
        store={store}
        known={value}
        shopping={shopping}
        run={run}
      />
    </>
  );
}

// Closing loses nothing, so it asks no confirmation (UX-02, CRS-50).
const switchOf = (lists, listId, closed, run) => () =>
  run(() => (closed ? lists.reopen(listId) : lists.close(listId)));

// An open list can be changed and used in a store; a closed one is read.
function OneList({ shopping, listId, value, run, store, setStoreId, storeId }) {
  const { t } = useTranslation();
  const { list, items, stores } = value;
  const [renaming, setRenaming] = useState(false);
  const closed = list.state === "closed";
  return (
    <>
      <ListTitle
        name={list.name}
        renaming={renaming}
        onCancel={() => setRenaming(false)}
        onRename={(name) => {
          setRenaming(false);
          run(() => shopping.lists.rename(listId, name));
        }}
      />
      {closed && <p className={styles.error}>{t("shopping.closedNotice")}</p>}
      {closed ? (
        <ClosedItems items={items} stores={stores} />
      ) : (
        <OpenList
          {...{ shopping, listId, value, run, store }}
          setStoreId={setStoreId}
          storeId={storeId}
        />
      )}
      <ListOptions
        closed={closed}
        listId={listId}
        onRename={() => setRenaming(true)}
        onSwitch={switchOf(shopping.lists, listId, closed, run)}
      />
      <div data-tour="shopping-share">
        <ShareList sharing={shopping.sharing} listId={listId} />
      </div>
      <StoreModeLink {...{ listId, store, items, closed }} />
    </>
  );
}

/**
 * One shopping list and its items.
 * @param {{shopping: object, listId: string,
 *   tourEntry?: import("react").ReactNode}} props The repositories, the list,
 *   and the entry of the guided tour.
 */
export function ListScreen({ shopping, listId, tourEntry }) {
  const { t } = useTranslation();
  const { value, loaded, error, run } = useList(shopping, listId);
  const [storeId, setStoreId] = useState("");
  const store = value?.stores.find(({ id }) => id === storeId) ?? null;

  return (
    <>
      <BackLink href="#/shopping">{t("shopping.back")}</BackLink>
      {value?.list && tourEntry}
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && !value.list && <p>{t("shopping.notFound")}</p>}
      {value?.list && (
        <OneList
          {...{ shopping, listId, value, run, store, setStoreId, storeId }}
        />
      )}
    </>
  );
}
