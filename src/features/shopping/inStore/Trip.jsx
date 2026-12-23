import { TillButton } from "../../checkout/TillButton.jsx";
import { PriceSummary } from "../../prices/PriceSummary.jsx";
import { createItemActions } from "../itemActions.js";
import { StoreFooter } from "./StoreFooter.jsx";
import { TripItems } from "./TripItems.jsx";
import { TripSheets } from "./TripSheets.jsx";
import { usePurchase } from "./usePurchase.js";
import { useTripSheets } from "./useTripSheets.js";

// An article added while shopping belongs to the store of the trip.
const addTo = (shopping, listId, store, run) => (label) => {
  const actions = createItemActions(shopping, listId);
  const content = { label, quantity: null, unit: null };
  return run(() => actions.add(content, store?.id ?? null));
};

// What was paid for a taken item, under its name.
const priceLine = (data, open) => (item) => (
  <PriceSummary item={item} data={data} onOpen={() => open(item)} />
);

// The way to the till, for the items taken in this trip (C1).
const tillOf = (context, split) => (
  <TillButton {...context} taken={split.taken} />
);

/**
 * The items of a trip and what can be done with them (CRS-30 to CRS-37).
 * @param {{listId: string, split: ReturnType<
 *   typeof import("../../../domain/shopping/purchase.js").splitByPurchase>,
 *   data: object, store: object|null, shopping: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} props
 */
export function Trip({ listId, split, data, store, shopping, run }) {
  const { last, mark, undo } = usePurchase(shopping.items, run);
  const sheets = useTripSheets({ ...data, store });
  // The box ticks at once, then the price is asked, unless the user chose
  // not to note prices while shopping (REF-16, ALG-04).
  const take = async (item) => {
    if ((await mark(item, "taken")) && data.priceEntry !== false) {
      sheets.openPrice(item);
    }
  };

  return (
    <>
      <TripItems
        split={split}
        order={store?.aisleOrder}
        onTake={take}
        onOptions={sheets.ask}
        onPutBack={(item) => mark(item, "todo")}
        detail={priceLine(data, sheets.openPrice)}
      />
      <StoreFooter
        last={last}
        onUndo={undo}
        onAdd={addTo(shopping, listId, store, run)}
        entries={data.ingredients}
        till={tillOf({ data, store, shopping, listId, run }, split)}
      />
      <TripSheets
        sheets={sheets}
        data={data}
        mark={mark}
        prices={shopping.prices}
        run={run}
        askStore={!store}
      />
    </>
  );
}
