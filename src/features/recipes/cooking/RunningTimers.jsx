import { timeLeft } from "../../../domain/recipes/cookingTimers.js";
import { Icon } from "../../../ui/Icon.jsx";
import { Timer } from "../../../ui/icons/index.js";
import { useRecipeTexts } from "../useRecipeTexts.js";
import stepStyles from "./Step.module.css";

/**
 * The timers of the other steps, which go on while one cooks further.
 * Touching one goes back to its step.
 * @param {{timers: object[], now: number,
 *   onOpen: (step: number) => void}} props The timers, the time in
 *   milliseconds, and what shows a step.
 */
export function RunningTimers({ timers, now, onOpen }) {
  const { t } = useRecipeTexts();
  return timers.map((timer) => (
    <button
      key={`${timer.step}/${timer.seconds}`}
      type="button"
      className={stepStyles.running}
      onClick={() => onOpen(timer.step)}
    >
      <Icon glyph={Timer} />
      <span>{t("recipes.cooking.timerOf", { step: timer.step })}</span>{" "}
      <strong>{timeLeft(timer, now)}</strong>
    </button>
  ));
}
