import controls from "../shopping/inStore/Controls.module.css";
import { focusFirst } from "./focusFirst.js";
import { usePriceTexts } from "./usePriceTexts.js";

/**
 * Tells whether the last price is offered in one touch (REF-11).
 * @param {{selected: object|undefined, record: object|null}} form The form.
 * @param {boolean} noted Whether the item already has a price.
 * @returns {boolean} True when it is offered.
 */
export function offersSame({ selected, record }, noted) {
  return (
    !noted && !record && Boolean(selected?.last) && !selected.product.byWeight
  );
}

/**
 * The last price of a product, confirmed in one touch (REF-11). Not offered for
 * something sold by weight, whose quantity changes every time, nor once the
 * item has a price: one touch too many would count it twice. Offered, it
 * comes first and takes the focus, so that no keyboard opens (ALG-07).
 * @param {{form: object, noted: boolean,
 *   onSame: (last: object) => void}} props
 */
export function SamePrice({ form, noted, onSame }) {
  const { t, texts } = usePriceTexts();
  const { selected } = form;
  if (!offersSame(form, noted)) {
    return null;
  }
  return (
    <button
      ref={focusFirst}
      type="button"
      className={controls.primary}
      onClick={() => onSame(selected.last)}
    >
      {t("prices.same", { price: texts.money(selected.last.cents) })}
    </button>
  );
}
