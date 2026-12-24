import { timeLeft } from "../../../domain/recipes/cookingTimers.js";
import { Button } from "../../../ui/components/Button.jsx";
import { Plus, Timer, X } from "../../../ui/icons/index.js";
import { useRecipeTexts } from "../useRecipeTexts.js";
import stepStyles from "./Step.module.css";
import { useDurationText } from "./useDurationText.js";

/**
 * A time of the step on show: a button that starts it, then what is left of
 * it in large figures, with more time or none.
 * @param {{step: number, seconds: number, timer: object|undefined,
 *   timers: object}} props The step, its time, the timer once started, and
 *   what can be done with the timers.
 */
export function StepTimer({ step, seconds, timer, timers }) {
  const { t } = useRecipeTexts();
  const time = useDurationText()(seconds);
  if (!timer) {
    return (
      <Button
        icon={Timer}
        className={stepStyles.launch}
        onClick={() => timers.start(step, seconds)}
      >
        {t("recipes.cooking.launch", { time })}
      </Button>
    );
  }
  return (
    <div
      className={stepStyles.counting}
      role="group"
      aria-label={t("recipes.cooking.timer", { time })}
    >
      <strong role="timer" className={stepStyles.figures}>
        {timeLeft(timer, timers.now)}
      </strong>
      <div className={stepStyles.pair}>
        <Button icon={Plus} onClick={() => timers.extend(timer, 1)}>
          {t("recipes.cooking.minutes", { count: 1 })}
        </Button>
        <Button icon={X} onClick={() => timers.stop(timer)}>
          {t("recipes.cooking.stopTimer")}
        </Button>
      </div>
      <p className={stepStyles.note}>{t("recipes.cooking.keepOpen")}</p>
    </div>
  );
}
