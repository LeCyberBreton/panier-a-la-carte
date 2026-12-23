import { useTranslation } from "react-i18next";

import { recurringOf } from "../../domain/shopping/recurring.js";
import { itemsForStore } from "../../domain/shopping/storeFilter.js";
import { AddPanel } from "../../ui/components/AddPanel.jsx";
import { UndoNotice } from "../../ui/UndoNotice.jsx";
import { AisleGroups } from "./AisleGroups.jsx";
import { AtHome } from "./AtHome.jsx";
import { createHomeActions, leftOut } from "./homeActions.js";
import { createItemActions } from "./itemActions.js";
import { ItemForm } from "./ItemForm.jsx";
import { ItemRow } from "./ItemRow.jsx";
import { RecurringItems } from "./RecurringItems.jsx";
import { useRemoval } from "./useRemoval.js";

function Line({ item, stores, known, actions, home, run, remove }) {
  const kept = Boolean(recurringOf(item.label, known.recurring));
  const setAtHome = async (on) => {
    const done = await run(() => home.mark(item, on));
    if (done && home.leaves(item, on)) {
      await remove(item);
    }
  };
  return (
    <ItemRow
      item={item}
      stores={stores}
      known={known}
      recurring={kept}
      onRecurring={() => run(() => actions.setRecurring(item, !kept))}
      onChange={(content) => run(() => actions.update(item, content))}
      onRemove={() => remove(item)}
      onAtHome={setAtHome}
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
 *   store: object|null, known: {list: object, products: object[], records: object[]},
 *   shopping: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} props The
 *   list, its items, the stores, the one on show, the repositories and how to
 *   change the data.
 */
export function ListItems(props) {
  const { listId, items, stores, store, known, shopping, run } = props;
  const { t } = useTranslation();
  const { removed, remove, undo } = useRemoval(shopping.items, run);
  const actions = createItemActions(shopping, listId);
  const home = createHomeActions(shopping, listId);
  const shown = itemsForStore(items, store, stores);
  const row = (item) => (
    <Line
      key={item.id}
      {...{ item, stores, known, actions, home, run, remove }}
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
      <AtHome
        foods={leftOut(known.list, items)}
        onAdd={(food) => run(() => home.add(food))}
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
