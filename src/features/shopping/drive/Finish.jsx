import { useTranslation } from "react-i18next";

import controls from "../inStore/Controls.module.css";

/**
 * Ends the reception once every article has an outcome (CRS-43).
 * @param {{pending: number, onFinish: () => void}} props How many articles
 *   still have no outcome, and what to do to end.
 */
export function Finish({ pending, onFinish }) {
  const { t } = useTranslation();
  return (
    <>
      {pending > 0 && <p>{t("drive.pending", { count: pending })}</p>}
      <button
        type="button"
        className={controls.primary}
        disabled={pending > 0}
        onClick={onFinish}
      >
        {t("drive.finish")}
      </button>
    </>
  );
}
