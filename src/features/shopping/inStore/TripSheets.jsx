import { productsFor } from "../../../domain/prices/history.js";
import { PriceSheet } from "../../prices/PriceSheet.jsx";
import { UnavailableSheet } from "./UnavailableSheet.jsx";

/**
 * The panel open during a trip: what to buy instead, or the price paid.
 * @param {{sheets: ReturnType<
 *   typeof import("./useTripSheets.js").useTripSheets>, data: object,
 *   mark: Function, prices: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>,
 *   askStore: boolean}} props
 */
export function TripSheets({ sheets, data, mark, prices, run, askStore }) {
  const { price, asked } = sheets;
  const choose = async (status, replacement, productId) => {
    sheets.closeAsked();
    const kept = await mark(asked, status, replacement);
    // A replacement is bought: its price is asked too.
    if (kept && status === "replaced") {
      sheets.openPrice(asked, productId);
    }
  };
  return (
    <>
      {asked && (
        <UnavailableSheet
          item={asked}
          choices={productsFor(asked.label, data.products, data.records)}
          onClose={sheets.closeAsked}
          onMark={choose}
        />
      )}
      {price && (
        <PriceSheet
          key={price.item.id}
          {...price}
          data={{ ...data, storeId: sheets.priceStore }}
          askStore={askStore}
          onStore={sheets.setStore}
          prices={prices}
          run={run}
          onClose={sheets.closePrice}
        />
      )}
    </>
  );
}
