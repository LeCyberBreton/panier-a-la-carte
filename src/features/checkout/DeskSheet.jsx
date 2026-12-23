import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";

// One anomaly as said at the desk (PRX-24).
function anomalyText({ label, kind, amount, mark, line }, texts, t) {
  return t(`receipt.anomaly.${kind}`, {
    name: label,
    amount: texts.money(Math.abs(amount)),
    times: mark?.times,
    ticket:
      mark?.ticketCents === undefined ? "" : texts.money(mark.ticketCents),
    shelf: line?.cents == null ? "" : texts.money(line.cents),
  });
}

// Copies the summary, to send it or paste it (PRX-24).
function CopyText({ text }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  if (!navigator.clipboard) {
    return null;
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <>
      <Button onClick={copy}>{t("receipt.copy")}</Button>
      {copied && <p role="status">{t("receipt.copied")}</p>}
    </>
  );
}

/**
 * The anomalies of the receipt said for the desk of the store, with their
 * total, as text to show or copy (PRX-24).
 * @param {{anomalies: object[], texts: object, onClose: () => void}} props
 */
export function DeskSheet({ anomalies, texts, onClose }) {
  const { t } = useTranslation();
  const net = anomalies.reduce((sum, { amount }) => sum + amount, 0);
  const lines = anomalies.map((anomaly) => ({
    key: anomaly.line?.item.id ?? anomaly.id,
    text: anomalyText(anomaly, texts, t),
  }));
  const total = t("receipt.net", { amount: texts.money(net) });
  return (
    <BottomSheet title={t("receipt.deskTitle")} onClose={onClose}>
      {lines.length === 0 ? (
        <p>{t("receipt.none")}</p>
      ) : (
        <>
          <ul>
            {lines.map(({ key, text }) => (
              <li key={key}>{text}</li>
            ))}
          </ul>
          <p>
            <strong>{total}</strong>
          </p>
          <CopyText
            text={[...lines.map(({ text }) => text), total].join("\n")}
          />
        </>
      )}
      <Button variant="primary" onClick={onClose}>
        {t("receipt.close")}
      </Button>
    </BottomSheet>
  );
}
