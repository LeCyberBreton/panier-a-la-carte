import { useTranslation } from "react-i18next";

import { Button } from "../../ui/components/Button.jsx";
import { Notice } from "../../ui/components/Notice.jsx";
import { priceTexts } from "../prices/format.js";

/**
 * What the amount paid says when it cannot be accepted at once: a partial
 * total, or a difference beyond the tolerance (2.4, À la caisse).
 * @param {{verdict: {difference: number, verdict: string}, missing: number,
 *   tolerance: number, onSave: () => void, onCheck: () => void,
 *   onFix: () => void}} props
 */
export function CheckoutVerdict({
  verdict,
  missing,
  tolerance,
  onSave,
  onCheck,
  onFix,
}) {
  const { t, i18n } = useTranslation();
  const texts = priceTexts(t, i18n.resolvedLanguage);
  const amount = texts.money(Math.abs(verdict.difference));
  const message =
    verdict.verdict === "partial"
      ? t("checkout.partial", { count: missing })
      : t(
          verdict.difference > 0 ? "checkout.checkMore" : "checkout.checkLess",
          {
            amount,
            tolerance: texts.money(tolerance),
          },
        );
  return (
    <>
      <div role="alert">
        <Notice tone="warn">{message}</Notice>
      </div>
      <Button variant="primary" onClick={onSave}>
        {t("checkout.save")}
      </Button>
      <Button onClick={onCheck}>{t("checkout.checkReceipt")}</Button>
      <Button onClick={onFix}>{t("checkout.fix")}</Button>
    </>
  );
}
