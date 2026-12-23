import { useTranslation } from "react-i18next";

import { expectedLines } from "../../domain/prices/receipt.js";
import { useList } from "../shopping/useList.js";
import { ReceiptCheck } from "./ReceiptCheck.jsx";
import { BackLink } from "../../ui/components/BackLink.jsx";

/**
 * The check of the receipt of one checkout of a list (2.4, Contrôle du
 * ticket), reached from the till.
 * @param {{shopping: object, listId: string, receiptId: string}} props The
 *   repositories, the list, and the checkout whose receipt is checked.
 */
export function ReceiptScreen({ shopping, listId, receiptId }) {
  const { t } = useTranslation();
  const { value, loaded, error, run } = useList(shopping, listId);
  const checkout = value?.checkouts.find(({ id }) => id === receiptId);
  return (
    <>
      <BackLink href={`#/shopping/${listId}`}>{t("receipt.back")}</BackLink>
      <h1>{t("receipt.title")}</h1>
      {error && <p role="alert">{t(`shopping.error.${error}`)}</p>}
      {loaded && !checkout && <p>{t("receipt.notFound")}</p>}
      {checkout && (
        <ReceiptCheck
          checkout={checkout}
          lines={expectedLines(checkout, value.items, value)}
          shopping={shopping}
          run={run}
        />
      )}
    </>
  );
}
