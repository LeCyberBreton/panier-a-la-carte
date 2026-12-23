import { useTranslation } from "react-i18next";

import { recurringOf } from "../../domain/shopping/recurring.js";
import { itemsForStore, storeOf } from "../../domain/shopping/storeFilter.js";
import { AddPanel } from "../../ui/components/AddPanel.jsx";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { AisleGroups } from "./AisleGroups.jsx";
import { createItemActions } from "./itemActions.js";
import { ItemForm } from "./ItemForm.jsx";
import { ItemRow } from "./ItemRow.jsx";
import { RecurringItems } from "./RecurringItems.jsx";
import { useRemoval } from "./useRemoval.js";

function Line({ item, stores, store, known, actions, run, onRemove }) {
  const kept = Boolean(recurringOf(item.label, known.recurring));
  return (
    <ItemRow
      item={item}
      stores={stores}
      known={known}
      recurring={kept}
      onRecurring={() => run(() => actions.setRecurring(item, !kept))}
      storeName={store ? undefined : storeOf(item, stores)?.name}
      onChange={(content) => run(() => actions.update(item, content))}
      onRemove={onRemove}
    />
  );
}

function AddItem({ known, items, onAdd }) {
  const { t } = useTranslation();
  return (
    <div data-tour="shopping-add">
      <AddPanel title={t("shopping.addTitle")} open={items.length === 0}>
        <ItemForm
          action={t("shopping.add")}
          entries={known.ingredients}
          onSubmit={onAdd}
        />
        <RecurringItems
          recurring={known.recurring}
          items={items}
          onAdd={({ label, quantity, unit, storeId }) =>
            onAdd({ label, quantity, unit }, storeId)
          }
        />
      </AddPanel>
    </div>
  );
}

/**
 * The items of a list, aisle by aisle: add, change, remove and undo.
 * @param {{listId: string, items: object[], stores: object[],
 *   store: object|null, known: {products: object[], records: object[]},
 *   shopping: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} props The
 *   list, its items, the stores, the one on show, the repositories and how to
 *   change the data.
 */
export function ListItems({
  listId,
  items,
  stores,
  store,
  known,
  shopping,
  run,
}) {
  const { t } = useTranslation();
  const { removed, remove, undo } = useRemoval(shopping.items, run);
  const actions = createItemActions(shopping, listId);
  const shown = itemsForStore(items, store, stores);
  const row = (item) => (
    <Line
      key={item.id}
      {...{ item, stores, store, known, actions, run }}
      onRemove={() => remove(item)}
    />
  );

  return (
    <>
      <AddItem
        {...{ known, items }}
        onAdd={(content, storeId) =>
          run(() => actions.add(content, storeId ?? store?.id ?? null))
        }
      />
      {shown.length === 0 && <p>{t("shopping.itemsEmpty")}</p>}
      <AisleGroups items={shown} order={store?.aisleOrder} row={row} />
      <UndoNotice
        message={removed && t("shopping.itemRemoved", { name: removed.label })}
        action={t("shopping.undo")}
        onUndo={undo}
      />
    </>
  );
}
