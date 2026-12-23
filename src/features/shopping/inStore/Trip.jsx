import { TillButton } from "../../checkout/TillButton.jsx";
import { PriceSummary } from "../../prices/PriceSummary.jsx";
import { createItemActions } from "../itemActions.js";
import { LastChange } from "./LastChange.jsx";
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

const BOUGHT = ["taken", "replaced"];

// What notes the price of the last item bought (REF-16): nothing once it has
// one, nor when prices are not noted while shopping (ALG-04).
function priceOf(last, data, open) {
  const item = data.items.find(({ id }) => id === last?.item.id);
  const wanted =
    data.priceEntry !== false &&
    BOUGHT.includes(last?.status) &&
    item?.priceRecordIds.length === 0;
  return wanted ? () => open(item, last.productId) : null;
}

// Unticking says nothing (P4), nor does a tick when prices are not noted
// while shopping (ALG-04): the box shows it.
const isSaid = (last, data) =>
  last?.status === "taken"
    ? data.priceEntry !== false
    : last?.status !== "todo";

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

  return (
    <>
      <TripItems
        split={split}
        order={store?.aisleOrder}
        onTake={(item) => mark(item, "taken")}
        onOptions={sheets.ask}
        onPutBack={(item) => mark(item, "todo")}
        detail={priceLine(data, sheets.openPrice)}
      />
      <StoreFooter
        onAdd={addTo(shopping, listId, store, run)}
        entries={data.ingredients}
        till={tillOf({ data, store, shopping, listId, run }, split)}
      >
        <LastChange
          last={isSaid(last, data) ? last : null}
          onUndo={undo}
          onPrice={priceOf(last, data, sheets.openPrice)}
        />
      </StoreFooter>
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
