import { useTranslation } from "react-i18next";

import { ReceiptScreen } from "../features/checkout/ReceiptScreen.jsx";
import { ReceiveScreen } from "../features/sharing/receive/ReceiveScreen.jsx";
import { AddScreen } from "../features/shopping/add/AddScreen.jsx";
import { DriveScreen } from "../features/shopping/drive/DriveScreen.jsx";
import { ProductScreen } from "../features/prices/ProductScreen.jsx";
import { ProductsScreen } from "../features/prices/ProductsScreen.jsx";
import { InStoreScreen } from "../features/shopping/inStore/InStoreScreen.jsx";
import { ListScreen } from "../features/shopping/ListScreen.jsx";
import { ListsScreen } from "../features/shopping/ListsScreen.jsx";
import { TourEntry } from "../features/tours/TourEntry.jsx";

// Keyed by product, so that one history never shows under another name.
function Prices({ shopping, storeId, productId }) {
  return productId ? (
    <ProductScreen key={productId} {...{ shopping, storeId, productId }} />
  ) : (
    <ProductsScreen {...{ shopping, storeId }} />
  );
}

// One list, or all of them, each with the entry of its tour (I3). Keyed by
// list, so that nothing of one list shows on another.
function Lists({ shopping, listId, entries }) {
  return listId ? (
    <ListScreen
      key={listId}
      shopping={shopping}
      listId={listId}
      tourEntry={<TourEntry {...entries.list} />}
    />
  ) : (
    <ListsScreen
      lists={shopping.lists}
      items={shopping.items}
      tourEntry={<TourEntry {...entries.lists} />}
    />
  );
}

/**
 * The shopping lists, one of them, one to add to or used in a store, or the prices.
 * @param {{shopping: object|null, route: {listId: string|null,
 *   inStore: boolean, adding: boolean, drive: boolean, storeId: string|null,
 *   receiptId: string|null, prices: object|null}}} props The
 *   repositories, null without storage, the screen in the address, and the
 *   entries of the tours of a list and of the lists.
 */
export function ShoppingPage({
  shopping,
  route,
  tourEntryProps,
  listsTourEntryProps,
}) {
  const { t } = useTranslation();
  const { listId, inStore, adding, drive, receive } = route;
  const { storeId, prices, receiptId } = route;
  if (!shopping) {
    return <h1>{t("shopping.title")}</h1>;
  }
  if (prices) {
    return <Prices shopping={shopping} {...prices} />;
  }
  if (receive) {
    return <ReceiveScreen backup={shopping.backup} />;
  }
  if (receiptId) {
    return (
      <ReceiptScreen key={receiptId} {...{ shopping, listId, receiptId }} />
    );
  }
  if (drive) {
    return <DriveScreen key={listId} {...{ shopping, listId }} />;
  }
  if (adding) {
    return <AddScreen key={listId} {...{ shopping, listId, storeId }} />;
  }
  if (inStore) {
    const key = `${listId}/${storeId}`;
    return <InStoreScreen key={key} {...{ shopping, listId, storeId }} />;
  }
  const entries = { list: tourEntryProps, lists: listsTourEntryProps };
  return <Lists {...{ shopping, listId, entries }} />;
}
