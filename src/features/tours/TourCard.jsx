import { useId } from "react";
import { useTranslation } from "react-i18next";

import { isLastStep } from "../../domain/tour/tourFlow.js";
import styles from "./Tours.module.css";
import { useCardBehaviour } from "./useCardBehaviour.js";
import { useStepHighlight } from "./useStepHighlight.js";

function StepText({ keyPrefix, position, titleId }) {
  const { t } = useTranslation();
  const number = position.index + 1;
  const total = position.tour.steps.length;
  const step = position.tour.steps[position.index];
  // A step can show a made-up screen, such as the sheet of a recipe.
  const Preview = step.preview;
  return (
    <div aria-live="polite" aria-atomic="true" className={styles.content}>
      <p className={styles.counter}>
        {t("tour.step", { current: number, total })}
      </p>
      <h2 id={titleId} className={styles.title}>
        {t(`${keyPrefix}.step${number}.title`)}
      </h2>
      <p>{t(`${keyPrefix}.step${number}.body`)}</p>
      {step.example && (
        <p className={styles.example}>
          <span className={styles.exampleLabel}>{t("tour.example")}</span>{" "}
          {t(`${keyPrefix}.step${number}.example`)}
        </p>
      )}
      {Preview && <Preview />}
    </div>
  );
}

function Controls({ position, onNext, onPrevious, onQuit }) {
  const { t } = useTranslation();
  const last = isLastStep(position);
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.button}
        disabled={position.index === 0}
        onClick={onPrevious}
      >
        {t("tour.previous")}
      </button>
      <button
        type="button"
        className={styles.button}
        onClick={last ? onQuit : onNext}
      >
        {last ? t("tour.finish") : t("tour.next")}
      </button>
      <button type="button" className={styles.button} onClick={onQuit}>
        {t("tour.quit")}
      </button>
    </div>
  );
}

/**
 * The card at the bottom of the screen that explains one step of a tour. The
 * rest of the screen is inert while it is shown, so no real action can be made.
 * @param {{active: {tour: object, index: number}|null, onNext: Function,
 *   onPrevious: Function, onQuit: Function}} props The position and actions.
 */
export function TourCard({ active, onNext, onPrevious, onQuit }) {
  const titleId = useId();
  const open = active !== null;
  const cardRef = useCardBehaviour(open, onQuit);
  useStepHighlight(active?.tour.steps[active.index].target);

  if (!open) {
    return null;
  }
  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={styles.card}
    >
      <StepText
        keyPrefix={active.tour.textKey}
        position={active}
        titleId={titleId}
      />
      <Controls
        position={active}
        onNext={onNext}
        onPrevious={onPrevious}
        onQuit={onQuit}
      />
    </div>
  );
}
