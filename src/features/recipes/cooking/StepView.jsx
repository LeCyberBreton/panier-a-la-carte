import { useEffect, useRef } from "react";

import { durationsOf, partsOf } from "../../../domain/recipes/cookingSteps.js";
import { Button } from "../../../ui/components/Button.jsx";
import { Progress } from "../../../ui/components/Progress.jsx";
import { ChevronLeft } from "../../../ui/icons/index.js";
import { useRecipeTexts } from "../useRecipeTexts.js";
import styles from "./Cooking.module.css";
import stepStyles from "./Step.module.css";
import { StepTimer } from "./StepTimer.jsx";
import { StepTools } from "./StepTools.jsx";

// The words of the step, its times on a ground of their own.
function Marked({ step }) {
  let at = 0;
  const parts = partsOf(step).map((part) => {
    at += part.text.length;
    return { ...part, at };
  });
  return parts.map(({ text, seconds, at: key }) =>
    seconds === null ? (
      <span key={key}>{text}</span>
    ) : (
      <mark key={key}>{text}</mark>
    ),
  );
}

// A new step starts at its top, and a screen reader reads it.
function Words({ text, language }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.focus({ preventScroll: true });
    window.scrollTo?.(0, 0);
  }, []);
  return (
    <p ref={ref} tabIndex={-1} className={stepStyles.words} lang={language}>
      <Marked step={text} />
    </p>
  );
}

function StepNav({ step, count, goTo }) {
  const { t } = useRecipeTexts();
  return (
    <div className={styles.dock}>
      {step > 1 && (
        <Button
          icon={ChevronLeft}
          className={styles.previous}
          label={t("recipes.cooking.previous")}
          onClick={() => goTo(step - 1)}
        />
      )}
      <Button
        variant="primary"
        className={styles.go}
        onClick={() => goTo(step + 1)}
      >
        {t(step < count ? "recipes.cooking.next" : "recipes.cooking.done")}
      </Button>
    </div>
  );
}

/**
 * One step, in letters read from a distance: its times to count, the voice
 * and the ingredients, then the way to the next one.
 * @param {{recipe: object, steps: string[], step: number, entries: object[],
 *   amount: object, timers: object, running: object[], voice: object,
 *   goTo: (step: number) => void}} props The recipe, its steps and the one on
 *   show, from 1; the timers, and those of this step.
 */
export function StepView(props) {
  const { recipe, steps, step, timers, running, voice, goTo } = props;
  const { t } = useRecipeTexts();
  const text = steps[step - 1];
  return (
    <>
      <div className={stepStyles.progress}>
        <Progress
          large
          status={t("recipes.cooking.step", { step, total: steps.length })}
          done={step}
          total={steps.length + 1}
        />
      </div>
      <div className={stepStyles.step}>
        <Words text={text} language={recipe.language} />
        {durationsOf(text).map((seconds) => (
          <StepTimer
            key={seconds}
            {...{ step, seconds, timers }}
            timer={running.find((timer) => timer.seconds === seconds)}
          />
        ))}
        <StepTools {...props} text={text} voice={voice} />
      </div>
      <StepNav step={step} count={steps.length} goTo={goTo} />
    </>
  );
}
