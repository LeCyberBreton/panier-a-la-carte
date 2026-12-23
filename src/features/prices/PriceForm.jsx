import { useTranslation } from "react-i18next";

import { useOnce } from "../../ui/useOnce.js";
import controls from "../shopping/inStore/Controls.module.css";
import { AlertList } from "./AlertList.jsx";
import { PriceFields } from "./PriceFields.jsx";
import { ProductChoices } from "./ProductChoices.jsx";
import { offersSame, SamePrice } from "./SamePrice.jsx";
import { createPriceSaving } from "./priceSaving.js";
import { StoreChoice } from "./StoreChoice.jsx";

/**
 * The last price in one touch, the product, the price and the button that
 * notes it (ALG-05 to ALG-07).
 * @param {{form: ReturnType<typeof import("./usePriceForm.js").usePriceForm>,
 *   item: object, data: object, askStore: boolean,
 *   onStore: (id: string) => void, noted: boolean, prices: object,
 *   run: Function,
 *   onClose: () => void}} props
 */
export function PriceForm(props) {
  const { form, data, askStore, onStore } = props;
  const { t } = useTranslation();
  const run = useOnce(props.run);
  const { save, same } = createPriceSaving({ ...props, run });

  return (
    <form className={controls.sheet} onSubmit={save} noValidate>
      {(askStore || form.record) && data.stores.length > 0 && (
        <StoreChoice
          stores={data.stores}
          storeId={form.storeId}
          onChange={form.record ? form.moveRecord : onStore}
        />
      )}
      <SamePrice form={form} noted={props.noted} onSame={same} />
      <ProductChoices
        choices={form.choices}
        chosen={form.selected?.product.id ?? null}
        stores={data.stores}
        onChoose={form.choose}
      />
      <PriceFields
        draft={form.draft}
        set={form.setDraft}
        isNew={!form.selected}
        focusPrice={!offersSame(form, props.noted)}
      />
      <AlertList alerts={form.alerts} />
      {form.error && <p role="alert">{t(`prices.error.${form.error}`)}</p>}
      <button type="submit" className={controls.primary}>
        {t(form.record ? "prices.correctSave" : "prices.save")}
      </button>
    </form>
  );
}
