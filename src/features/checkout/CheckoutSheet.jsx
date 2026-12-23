import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import { Notice } from "../../ui/components/Notice.jsx";
import { CheckoutForm } from "./CheckoutForm.jsx";
import { CheckoutVerdict } from "./CheckoutVerdict.jsx";
import { useTill } from "./useTill.js";
import styles from "./Checkout.module.css";

// Said once the checkout is kept, with the way back (UX-02).
function Saved({ saved, listId, onUndo, onDone }) {
  const { t } = useTranslation();
  const receipt = `#/shopping/${listId}/receipt/${saved.record.id}`;
  return (
    <div role="status" className={styles.actions}>
      <Notice tone="ok">
        {t(saved.closed ? "checkout.savedClosed" : "checkout.saved")}
      </Notice>
      <Button onClick={() => (window.location.hash = receipt)}>
        {t("checkout.checkReceipt")}
      </Button>
      <Button variant="quiet" onClick={onUndo}>
        {t("checkout.undo")}
      </Button>
      <Button variant="primary" onClick={onDone}>
        {t("checkout.done")}
      </Button>
    </div>
  );
}

/**
 * The till (2.4): the amount paid for the items taken and not yet paid in
 * this store (C1), the difference with what was expected, and the checkout
 * kept when it is within the tolerance or on demand (C4, C7).
 * @param {{items: object[], data: object, store: object|null,
 *   shopping: object, listId: string, run: Function,
 *   onClose: () => void}} props
 */
export function CheckoutSheet({
  items,
  data,
  store,
  shopping,
  listId,
  run,
  onClose,
}) {
  const { t } = useTranslation();
  const till = useTill({ items, data, store, shopping, listId, run });
  const { total, entry, checkout } = till;
  const done = () =>
    checkout.saved?.closed ? (window.location.hash = "#/shopping") : onClose();
  return (
    <BottomSheet title={t("checkout.title")} onClose={onClose}>
      {checkout.saved ? (
        <Saved
          saved={checkout.saved}
          listId={listId}
          onUndo={checkout.undo}
          onDone={done}
        />
      ) : entry ? (
        <CheckoutVerdict
          verdict={entry.verdict}
          missing={total.missing}
          tolerance={data.tolerance}
          onSave={till.keep}
          onCheck={till.check}
          onFix={() => till.setEntry(null)}
        />
      ) : (
        <CheckoutForm total={total} onDone={till.read} />
      )}
    </BottomSheet>
  );
}
