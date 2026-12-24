import { useEffect, useRef } from "react";

import { minutesOver } from "../../../domain/recipes/cookingTimers.js";
import { Button } from "../../../ui/components/Button.jsx";
import { Icon } from "../../../ui/Icon.jsx";
import { BellRing, Plus } from "../../../ui/icons/index.js";
import { useRecipeTexts } from "../useRecipeTexts.js";
import styles from "./Cooking.module.css";
import wholeStyles from "./Whole.module.css";

// How many more minutes are offered when a timer rings.
const MORE = 2;

function Answers({ timers }) {
  const { t } = useRecipeTexts();
  const { over } = timers;
  return (
    <div className={`${styles.dock} ${styles.stacked}`}>
      <Button
        variant="primary"
        className={styles.go}
        onClick={() => timers.stop(over)}
      >
        {t("recipes.cooking.stopRinging")}
      </Button>
      <Button wide icon={Plus} onClick={() => timers.extend(over, MORE)}>
        {t("recipes.cooking.moreTime", { count: MORE })}
      </Button>
    </div>
  );
}

/**
 * The whole screen while a timer rings: which step it was for, and since when
 * it is over, if the phone was asleep.
 * @param {{timers: object, steps: string[]}} props The timers, one of them
 *   over, and the steps of the recipe.
 */
export function Ringing({ timers, steps }) {
  const { t } = useRecipeTexts();
  const { over, now } = timers;
  const late = minutesOver(over, now);
  const headingRef = useRef(null);
  useEffect(() => headingRef.current.focus(), []);
  return (
    <div className={styles.screen}>
      <div className={wholeStyles.whole}>
        <span className={wholeStyles.disc}>
          <Icon glyph={BellRing} />
        </span>
        <h1 ref={headingRef} tabIndex={-1} className={styles.big} role="alert">
          {t("recipes.cooking.over")}
        </h1>
        {late > 0 && (
          <p className={wholeStyles.late}>
            {t("recipes.cooking.overSince", { count: late })}
          </p>
        )}
        <p className={wholeStyles.about}>
          {t("recipes.cooking.about", {
            step: over.step,
            text: steps[over.step - 1],
            interpolation: { escapeValue: false },
          })}
        </p>
      </div>
      <Answers timers={timers} />
    </div>
  );
}
