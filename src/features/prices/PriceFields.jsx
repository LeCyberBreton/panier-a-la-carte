import { useTranslation } from "react-i18next";

import { INPUT_UNIT_NAMES } from "../../domain/shopping/quantity.js";
import { Fold } from "../../ui/components/Fold.jsx";
import { focusFirst } from "./focusFirst.js";
import controls from "../shopping/inStore/Controls.module.css";
import { Labelled, Tick } from "./Labelled.jsx";
import styles from "./Prices.module.css";

function UnitSelect({ draft, set }) {
  const { t } = useTranslation();
  return (
    <Labelled label={t("shopping.field.unit")}>
      {(id) => (
        <select
          id={id}
          className={controls.input}
          value={draft.unit}
          onChange={(event) => set({ ...draft, unit: event.target.value })}
        >
          {INPUT_UNIT_NAMES.map((unit) => (
            <option key={unit} value={unit}>
              {t(`unitNames.${unit}`)}
            </option>
          ))}
        </select>
      )}
    </Labelled>
  );
}

function Amount({ label, name, draft, set, first = false }) {
  return (
    <Labelled label={label}>
      {(id) => (
        <input
          id={id}
          ref={first ? focusFirst : undefined}
          className={controls.input}
          inputMode="decimal"
          value={draft[name]}
          onChange={(event) => set({ ...draft, [name]: event.target.value })}
        />
      )}
    </Labelled>
  );
}

// The price is for the whole quantity, or for one kilo or litre of it.
function priceLabel({ perMeasure, unit }) {
  if (!perMeasure) {
    return "price";
  }
  return `perMeasure.${unit === "l" || unit === "ml" ? "l" : "kg"}`;
}

// A brand and the way it is sold are only asked for a new product (REF-12).
function ProductFields({ draft, set }) {
  const { t } = useTranslation();
  const sell = (byWeight) =>
    set({
      ...draft,
      byWeight,
      perMeasure: false,
      ...(byWeight ? { quantity: "", unit: "kg" } : {}),
    });
  return (
    <>
      <Labelled label={t("prices.brand")}>
        {(id) => (
          <input
            id={id}
            className={controls.input}
            value={draft.brand}
            onChange={(event) => set({ ...draft, brand: event.target.value })}
          />
        )}
      </Labelled>
      <Tick
        label={t("prices.sellByWeight")}
        checked={draft.byWeight}
        onChange={sell}
      />
    </>
  );
}

// What is seldom typed, kept under "More" (ALG-06), open when it holds
// something or the product is sold by weight.
function MoreFields({ draft, set, isNew, amount }) {
  const { t } = useTranslation();
  const filled = Boolean(draft.brand || draft.discount || draft.byWeight);
  return (
    <Fold title={t("prices.more")} level={3} forceOpen={filled}>
      {isNew && <ProductFields draft={draft} set={set} />}
      {amount("discount", "discount")}
    </Fold>
  );
}

/**
 * The price shown first, with the number pad (ALG-05, PRX-07), the
 * quantity and the unit of the list; the brand, the way it is sold and a
 * discount under "More" (ALG-06, S26).
 * @param {{draft: object, set: (draft: object) => void, isNew: boolean,
 *   focusPrice: boolean}} props The fields, whether the product is new, and
 *   whether the price takes the focus.
 */
export function PriceFields({ draft, set, isNew, focusPrice }) {
  const { t } = useTranslation();
  const amount = (key, name, first = false) => (
    <Amount
      label={t(`prices.${key}`)}
      name={name}
      draft={draft}
      set={set}
      first={first}
    />
  );
  return (
    <>
      {draft.byWeight && (
        <Tick
          label={t("prices.typePerMeasure")}
          checked={draft.perMeasure}
          onChange={(perMeasure) => set({ ...draft, perMeasure })}
        />
      )}
      <div className={styles.row}>
        {amount(priceLabel(draft), "price", focusPrice)}
        {amount("quantity", "quantity")}
      </div>
      <UnitSelect draft={draft} set={set} />
      <MoreFields draft={draft} set={set} isNew={isNew} amount={amount} />
    </>
  );
}
