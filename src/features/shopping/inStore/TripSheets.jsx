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
    // The product is kept, for the price of what was bought instead.
    await mark(asked, status, replacement, productId);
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
