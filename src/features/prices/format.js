import { toShownQuantity } from "../../domain/shopping/quantity.js";
import { unitDecimals, unitPrice } from "../../domain/prices/unitPrice.js";

const euros = (cents, language, decimals = 2) =>
  new Intl.NumberFormat(language, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(cents / 100);

const number = (value, language, options) =>
  new Intl.NumberFormat(language, options).format(value);

/**
 * Texts for amounts, in the format of the language (LNG-03).
 * @param {(key: string, values?: object) => string} t Translations.
 * @param {string} language The language shown.
 */
export function priceTexts(t, language) {
  const quantity = (amount, base) => {
    const { value, unit } = toShownQuantity(amount, base);
    const shown = number(value, language, { maximumFractionDigits: 3 });
    return t(`amount.${unit}`, { count: value, value: shown });
  };
  return {
    money: (cents) => euros(cents, language),
    /** For example "0,183 € la pièce" (REF-04). */
    unit(price) {
      const one = unitPrice(price);
      const shown = euros(one.cents, language, unitDecimals(one));
      return t(`prices.per.${one.measure}`, { price: shown });
    },
    percent: (value) =>
      number(Math.abs(value), language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    /** What a field holds to show a quantity. */
    decimal: (value) =>
      number(value, language, {
        useGrouping: false,
        maximumFractionDigits: 3,
      }),
    date: (iso) => new Date(iso).toLocaleDateString(language),
    quantity,
    /** The brand and the size of a product. */
    product({ brand, byWeight, quantity: size, unit }) {
      const format = byWeight ? t("prices.byWeight") : quantity(size, unit);
      return `${brand ?? t("prices.noBrand")} · ${format}`;
    },
    /** What a field holds to show an amount: "2,30". */
    field: (cents) =>
      number(cents / 100, language, {
        useGrouping: false,
        minimumFractionDigits: 2,
      }),
  };
}
