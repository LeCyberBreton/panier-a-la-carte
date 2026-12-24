import { PriceSummary } from "../../prices/PriceSummary.jsx";
import { createItemActions } from "../itemActions.js";
import { AllTaken } from "./AllTaken.jsx";
import { FinishTrip } from "./FinishTrip.jsx";
import { LastChange } from "./LastChange.jsx";
import { StoreFooter } from "./StoreFooter.jsx";
import { TripItems } from "./TripItems.jsx";
import { TripSheets } from "./TripSheets.jsx";
import { useFinish } from "./useFinish.js";
import { usePurchase } from "./usePurchase.js";
import { useStage } from "./useStage.js";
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

// The items, and within reach of the thumb what can be done next.
function Items({ trip, stage, sheets, mark, footer }) {
  const { listId, split, data, store, shopping, run, header } = trip;
  const take = (item) => {
    stage.set("start");
    mark(item, "taken");
  };
  return (
    <>
      {header}
      <TripItems
        split={split}
        order={store?.aisleOrder}
        onTake={take}
        onPutBack={(item) => mark(item, "todo")}
        detail={priceLine(data, sheets.openPrice)}
      />
      <StoreFooter
        onAdd={addTo(shopping, listId, store, run)}
        entries={data.ingredients}
        onFinish={split.taken.length > 0 ? () => stage.set("finish") : null}
        startAdding={stage.adding}
      >
        {footer}
      </StoreFooter>
    </>
  );
}

// The screen of the trip: all is taken, some is left at the end, or the items.
function Stage({ trip, stage, sheets, mark, finish, lastChange }) {
  const { split, totalLine } = trip;
  if (stage.shown === "all") {
    return (
      <AllTaken
        count={split.taken.length}
        totalLine={totalLine}
        onPaid={finish}
        onForgotten={() => stage.set("adding")}
      >
        {lastChange}
      </AllTaken>
    );
  }
  if (stage.shown === "finish") {
    const left = [...split.toTake, ...split.notFound];
    return (
      <FinishTrip
        {...{ left, onBack: () => stage.set("start"), onFinish: finish }}
        onReplace={sheets.ask}
      />
    );
  }
  return <Items {...{ trip, stage, sheets, mark }} footer={lastChange} />;
}

/**
 * The items of a trip and what can be done with them (CRS-30 to CRS-37), then
 * its end (CRS-52).
 * @param {{listId: string, split: ReturnType<
 *   typeof import("../../../domain/shopping/purchase.js").splitByPurchase>,
 *   data: object, store: object|null, shopping: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>,
 *   header: import("react").ReactNode,
 *   totalLine: import("react").ReactNode,
 *   onFinished: (done: object) => void}} props The items of the trip, the
 *   repositories, what stays above the items, the running total if it is worth
 *   showing, and what to do once it is over.
 */
export function Trip(props) {
  const { split, data, store, shopping, run } = props;
  const { last, mark, undo } = usePurchase(
    shopping.items,
    run,
    store ? ({ id }) => shopping.stores.noteTick(store.id, id) : undefined,
  );
  const sheets = useTripSheets({ ...data, store });
  const stage = useStage(split);
  const finish = useFinish(props);
  const lastChange = (
    <LastChange
      last={isSaid(last, data) ? last : null}
      onUndo={undo}
      onPrice={priceOf(last, data, sheets.openPrice)}
    />
  );
  return (
    <>
      <Stage trip={props} {...{ stage, sheets, mark, finish, lastChange }} />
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
