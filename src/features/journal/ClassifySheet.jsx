import { useTranslation } from "react-i18next";

import { BottomSheet } from "../../ui/BottomSheet.jsx";
import { Button } from "../../ui/components/Button.jsx";
import styles from "./Linked.module.css";

const CHOICES = ["watch", "avoid"];

/**
 * Lets the user class a food of the landmarks as "to watch" or "to avoid"
 * (JRN-35, J9), or take the class off. Nothing is classed without this
 * gesture (JRN-21). Classing as "to avoid" says to talk to a professional
 * first (SAN-15).
 * @param {{food: string, person: string, current: "watch"|"avoid"|null,
 *   onChoose: (status: "watch"|"avoid"|null) => void,
 *   onClose: () => void}} props
 */
export function ClassifySheet({ food, person, current, onChoose, onClose }) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      title={t("journal.landmarks.classTitle", { food, person })}
      onClose={onClose}
    >
      <p>{t("journal.landmarks.classIntro")}</p>
      <ul className={styles.choices}>
        {CHOICES.map((choice) => (
          <li key={choice}>
            <Button
              variant={current === choice ? "primary" : "secondary"}
              aria-pressed={current === choice}
              onClick={() => onChoose(choice)}
            >
              {t(`journal.landmarks.class.${choice}`)}
            </Button>
            <span className={styles.detail}>
              {t(`journal.landmarks.classHelp.${choice}`)}
            </span>
          </li>
        ))}
      </ul>
      <p>{t("journal.landmarks.professional")}</p>
      {current && (
        <Button variant="quiet" onClick={() => onChoose(null)}>
          {t("journal.landmarks.class.none")}
        </Button>
      )}
      <Button onClick={onClose}>{t("journal.landmarks.cancel")}</Button>
    </BottomSheet>
  );
}
