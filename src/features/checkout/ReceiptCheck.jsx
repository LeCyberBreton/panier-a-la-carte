import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../ui/components/Button.jsx";
import { Notice } from "../../ui/components/Notice.jsx";
import { priceTexts } from "../prices/format.js";
import { DeskSheet } from "./DeskSheet.jsx";
import { ExtraLines } from "./ExtraLines.jsx";
import { ReceiptLine } from "./ReceiptLine.jsx";
import { useReceiptCheck } from "./useReceiptCheck.js";
import styles from "./Receipt.module.css";

// What was expected, what was paid, and the difference (PRX-23).
const amountsText = (checkout, difference, texts, t) =>
  t("receipt.amounts", {
    expected: texts.money(checkout.expectedCents - checkout.discountCents),
    paid: texts.money(checkout.paidCents),
    difference: texts.money(difference),
  });

// What the anomalies explain of the difference, and what is left (PRX-23).
function Findings({ findings, texts }) {
  const { t } = useTranslation();
  return (
    <div role="status" className={styles.findings}>
      <p>
        {t("receipt.explained", { amount: texts.money(findings.explained) })}
      </p>
      <p>
        <strong>
          {t("receipt.unexplained", {
            amount: texts.money(findings.unexplained),
          })}
        </strong>
      </p>
    </div>
  );
}

// The lines the receipt should hold, each with how it shows there.
function ExpectedLines({ check, lines, texts }) {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="receipt-expected">
      <h2 id="receipt-expected">{t("receipt.expected")}</h2>
      <ul className={styles.lines}>
        {lines.map(({ item, ...line }) => (
          <ReceiptLine
            key={item.id}
            line={{ item, ...line }}
            value={check.draft[item.id]}
            error={check.wrong[item.id]}
            texts={texts}
            onChange={(patch) => check.setLine(item.id, patch)}
          />
        ))}
      </ul>
    </section>
  );
}

// The summary for the desk, and the check kept with what it says once done.
function Actions({ check, onDesk }) {
  const { t } = useTranslation();
  return (
    <>
      <div className={styles.actions}>
        <Button onClick={onDesk}>{t("receipt.desk")}</Button>
        <Button variant="primary" onClick={check.save}>
          {t("receipt.validate")}
        </Button>
      </div>
      {check.kept && (
        <div role="status">
          <Notice tone="ok">{t("receipt.saved")}</Notice>
        </div>
      )}
    </>
  );
}

/**
 * The check of a receipt against a checkout (PRX-20 to PRX-25).
 * @param {{checkout: object, lines: object[], shopping: object,
 *   run: Function}} props
 */
export function ReceiptCheck({ checkout, lines, shopping, run }) {
  const { t, i18n } = useTranslation();
  const texts = priceTexts(t, i18n.resolvedLanguage);
  const check = useReceiptCheck({
    checkout,
    lines,
    shopping,
    run,
    field: texts.field,
  });
  const [desk, setDesk] = useState(false);
  return (
    <>
      <p>{amountsText(checkout, check.difference, texts, t)}</p>
      <ExpectedLines check={check} lines={lines} texts={texts} />
      <ExtraLines
        extras={check.extras}
        texts={texts}
        onChange={check.setExtras}
      />
      <Findings findings={check.findings} texts={texts} />
      <Actions check={check} onDesk={() => setDesk(true)} />
      {desk && (
        <DeskSheet
          anomalies={check.findings.anomalies}
          texts={texts}
          onClose={() => setDesk(false)}
        />
      )}
    </>
  );
}
