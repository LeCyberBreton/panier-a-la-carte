import { useState } from "react";
import { useTranslation } from "react-i18next";

import { unpaidItems } from "../../domain/prices/checkout.js";
import { Button } from "../../ui/components/Button.jsx";
import { CheckoutSheet } from "./CheckoutSheet.jsx";

/**
 * The way to the till, once an item is taken and not yet paid (C1).
 * @param {{taken: object[], data: object, store: object|null,
 *   shopping: object, listId: string, run: Function}} props The items taken
 *   in this trip, the data of the list, and how to change it.
 */
export function TillButton({ taken, data, store, shopping, listId, run }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const unpaid = unpaidItems(taken, data.checkouts ?? []);
  // The items are kept while the till is open, so that saving does not
  // change what it shows.
  const start = () => {
    setItems(unpaid);
    setOpen(true);
  };
  return (
    <>
      {unpaid.length > 0 && (
        <Button variant="primary" onClick={start}>
          {t("checkout.open")}
        </Button>
      )}
      {open && (
        <CheckoutSheet
          {...{ items, data, store, shopping, listId, run }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
