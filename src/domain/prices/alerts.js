import { productsFor, recordsOf } from "./history.js";
import { unitPrice, variation } from "./unitPrice.js";

/** Smallest change signalled, in percent, unless set otherwise (REF-20). */
export const DEFAULT_THRESHOLD = 1;

// Beyond this change, a typing mistake is likely.
const SUSPICIOUS = 50;

function changeAlerts(price, previous, threshold) {
  const percent = previous && variation(price, previous);
  if (percent === null || percent === undefined) {
    return [];
  }
  const alerts = [];
  if (Math.abs(percent) >= threshold) {
    const code = percent > 0 ? "up" : "down";
    alerts.push({ code, percent, previous });
  }
  if (Math.abs(percent) > SUSPICIOUS) {
    alerts.push({ code: "check", percent, previous });
  }
  return alerts;
}

// Another product of the same article that costs less per measure.
function cheaperAlert(price, product, { products, records }) {
  const now = unitPrice(price);
  const others = productsFor(product.label, products, records)
    .filter((other) => other.product.id !== product.id && other.last)
    .map((other) => ({ ...other, unit: unitPrice(other.last) }))
    .filter(
      ({ unit }) => unit.measure === now.measure && unit.cents < now.cents,
    )
    .sort((a, b) => a.unit.cents - b.unit.cents);
  const [best] = others;
  return best
    ? [{ code: "cheaper", product: best.product, previous: best.last }]
    : [];
}

/**
 * What is worth saying about a price, before or after it is saved. Prices are
 * compared before any discount (REF-07).
 * @param {{id?: string, storeId: string|null, cents: number, quantity: number,
 *   unit: string, date: string}} price The price.
 * @param {{product: {id?: string, label: string, byWeight: boolean},
 *   products: object[], records: object[], threshold?: number}} known The
 *   product it is for, and everything already noted.
 * @returns {{code: string, percent?: number, previous?: object,
 *   product?: object}[]} Codes: new, up, down, check, format, cheaper.
 */
export function priceAlerts(price, known) {
  const { product, records, threshold = DEFAULT_THRESHOLD } = known;
  const earlier = recordsOf(records, product.id).filter(
    (one) => one.id !== price.id && one.date <= price.date,
  );
  const cheaper = cheaperAlert(price, product, known);
  if (earlier.length === 0) {
    return [{ code: "new" }, ...cheaper];
  }
  const here = earlier.findLast((one) => one.storeId === price.storeId);
  const alerts = changeAlerts(price, here, threshold);
  const former = here ?? earlier.at(-1);
  const resized =
    !product.byWeight &&
    former.unit === price.unit &&
    former.quantity !== price.quantity;
  if (resized) {
    alerts.push({ code: "format", previous: former });
  }
  return [...alerts, ...cheaper];
}
