import { useState } from "react";
import { useTranslation } from "react-i18next";

import { unpaidItems } from "../../domain/prices/checkout.js";
import { Button } from "../../ui/components/Button.jsx";
import { useList } from "../shopping/useList.js";
import { CheckoutSheet } from "./CheckoutSheet.jsx";

/**
 * "Note the total paid", once the shopping is over and for as long as some of
 * what was taken has no checkout (C1). Never asked: it can be left alone.
 * @param {{shopping: object, listId: string, storeId: string|null}} props The
 *   repositories, the list, and the store of the trip, if one was chosen.
 */
export function NoteTotal({ shopping, listId, storeId }) {
  const { t } = useTranslation();
  const { value, run } = useList(shopping, listId);
  // The items are kept while the sheet is open, so that saving does not
  // change what it shows.
  const [items, setItems] = useState(null);
  const unpaid = unpaidItems(value?.items ?? [], value?.checkouts ?? []);
  return (
    <>
      {unpaid.length > 0 && (
        <Button compact aria-haspopup="dialog" onClick={() => setItems(unpaid)}>
          {t("checkout.note")}
        </Button>
      )}
      {items && (
        <CheckoutSheet
          {...{ items, data: value, storeId, shopping, listId, run }}
          onClose={() => setItems(null)}
        />
      )}
    </>
  );
}
