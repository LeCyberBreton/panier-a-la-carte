import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../../ui/components/Button.jsx";
import { IconAction } from "../../../ui/components/IconAction.jsx";
import { CircleHelp, FileText } from "../../../ui/icons/index.js";
import { useModal } from "../../../ui/useModal.js";
import styles from "./Codes.module.css";
import { useScanner } from "./useScanner.js";

// One dot for each code of the list, full once read. The words say the same.
function Progress({ progress }) {
  const { t } = useTranslation();
  const { status, got = 0, total = 0 } = progress;
  return (
    <>
      <div className={styles.dots} aria-hidden="true">
        {Array.from({ length: total }, (_, place) => (
          <span key={place} data-read={place < got ? "" : undefined} />
        ))}
      </div>
      <p role="status">{t(`receive.scan.${status}`)}</p>
    </>
  );
}

/**
 * The camera, on the whole screen, to read the codes shown by another phone
 * (JSN-51). Nothing to tap: it ends by itself once the list is complete.
 * @param {{onList: (bytes: Uint8Array) => void, onRefused: () => void,
 *   onFile: () => void, onHelp: () => void, onClose: () => void}} props What to
 *   do with the list, without a camera, to choose a file instead, to be shown
 *   how it works, and to leave.
 */
export function Scanner({ onList, onRefused, onFile, onHelp, onClose }) {
  const { t } = useTranslation();
  const ref = useModal();
  const headingId = useId();
  const { videoRef, progress } = useScanner({ onList, onRefused });

  return (
    <dialog
      ref={ref}
      className={styles.scanner}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <video ref={videoRef} className={styles.video} muted playsInline />
      <div className={styles.head}>
        <h1 id={headingId}>{t("receive.scan.title")}</h1>
        <IconAction kind="close" label={t("ui.close")} onClick={onClose} />
      </div>
      <div className={styles.frame} aria-hidden="true" />
      <div className={styles.foot}>
        <Progress progress={progress} />
        <Button wide icon={FileText} onClick={onFile}>
          {t("receive.file")}
        </Button>
        <Button wide icon={CircleHelp} onClick={onHelp}>
          {t("tour.help")}
        </Button>
      </div>
    </dialog>
  );
}
