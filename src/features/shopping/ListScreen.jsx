import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "../../ui/components/Button.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";
import { Dock } from "../../ui/components/Dock.jsx";
import { Lead } from "../../ui/components/Lead.jsx";
import { ShoppingCart } from "../../ui/icons/index.js";
import { NoteTotal } from "../checkout/NoteTotal.jsx";
import { ClosedItems } from "./ClosedItems.jsx";
import { ListBar } from "./ListBar.jsx";
import { ListItems } from "./ListItems.jsx";
import { ListProgress } from "./ListProgress.jsx";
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

// Where the list stands: closed, empty, or what is left to get.
function Standing({ closed, items }) {
  const { t } = useTranslation();
  if (closed) {
    return <p className={styles.error}>{t("shopping.closedNotice")}</p>;
  }
  if (items.length === 0) {
    return <Lead>{t("shopping.listLead")}</Lead>;
  }
  return <ListProgress quiet items={items} />;
}

// What an open list shows: the store choice and the items; the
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
  const { items, stores } = value;
  return (
    <>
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

// An open list can be changed and used in a store; a closed one is read.
function OneList(props) {
  const { shopping, listId, value, run, store, setStoreId, storeId } = props;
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
      <ListBar
        {...{ shopping, listId, closed, run }}
        onRename={() => setRenaming(true)}
      >
        <Standing closed={closed} items={items} />
      </ListBar>
      {closed ? (
        <>
          <NoteTotal shopping={shopping} listId={listId} storeId={null} />
          <ClosedItems items={items} stores={stores} />
        </>
      ) : (
        <OpenList
          {...{ shopping, listId, value, run, store }}
          setStoreId={setStoreId}
          storeId={storeId}
        />
      )}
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
