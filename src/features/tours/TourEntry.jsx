import { useTranslation } from "react-i18next";

import { IconAction } from "../../ui/components/IconAction.jsx";
import { Icon } from "../../ui/Icon.jsx";
import { CircleHelp } from "../../ui/icons/index.js";
import styles from "./Tours.module.css";

/**
 * The "Help" button at the top of the page, which starts its tour (SIM-11,
 * VIS-03). Nothing is offered in the page itself (ALG-01): a dot marks a
 * tour not seen yet (VIS-10), and a short message, once for the whole
 * application, says where the tours are (ALG-02).
 * @param {{tour: object, fresh: boolean, hint: boolean, onStart: Function,
 *   onHintClose: Function, launcherRef: object}} props The tour and its
 *   actions.
 */
export function TourEntry({
  tour,
  fresh,
  hint,
  onStart,
  onHintClose,
  launcherRef,
}) {
  const { t } = useTranslation();
  const label = t("tour.launch", { name: t(`${tour.textKey}.name`) });
  return (
    <div className={styles.entry}>
      <button
        ref={launcherRef}
        type="button"
        className={`${styles.button} ${styles.help}`}
        aria-label={fresh ? t("tour.fresh", { label }) : label}
        onClick={onStart}
      >
        <Icon glyph={CircleHelp} />
        {t("tour.help")}
        {fresh && <span className={styles.dot} aria-hidden="true" />}
      </button>
      {hint && (
        <div className={styles.hint} role="status">
          <p>{t("tour.hint")}</p>
          <IconAction
            kind="close"
            label={t("tour.closeHint")}
            onClick={onHintClose}
          />
        </div>
      )}
    </div>
  );
}
