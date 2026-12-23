import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import controls from "../shopping/inStore/Controls.module.css";
import { useRemoval } from "../shopping/useRemoval.js";
import { PriceForm } from "./PriceForm.jsx";
import { SavedPrices } from "./SavedPrices.jsx";
import { usePriceForm } from "./usePriceForm.js";

/**
 * Notes the price of an item just ticked. It can be closed without typing
 * anything (REF-14, REF-16).
 * @param {{item: object, data: {products: object[], records: object[],
 *   stores: object[], threshold: number, storeId: string|null},
 *   productId?: string, askStore: boolean, onStore: (id: string) => void,
 *   prices: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>,
 *   onClose: () => void}} props The item, what is known, the product chosen
 *   beforehand, whether to ask for the store, and the price repository.
 */
export function PriceSheet(props) {
  const { item, data, prices, run, onClose } = props;
  const { t } = useTranslation();
  const form = usePriceForm({ item, data, productId: props.productId });
  const removal = useRemoval(prices, run);
  const saved = data.records.filter((record) =>
    item.priceRecordIds.includes(record.id),
  );

  return (
    <BottomSheet
      title={t("prices.title", { name: item.label })}
      onClose={onClose}
    >
      <div className={controls.sheet}>
        <SavedPrices
          records={saved}
          products={data.products}
          removal={removal}
          onCorrect={form.correct}
        />
        <PriceForm form={form} noted={saved.length > 0} {...props} />
        <button type="button" className={controls.plain} onClick={onClose}>
          {t(saved.length > 0 ? "prices.close" : "prices.skip")}
        </button>
      </div>
    </BottomSheet>
  );
}
