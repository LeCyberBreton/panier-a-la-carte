import { useState } from "react";

import { CookingHeader } from "./CookingHeader.jsx";
import { CookingMenu } from "./CookingMenu.jsx";
import styles from "./Cooking.module.css";
import { Finished } from "./Finished.jsx";
import { GetReady } from "./GetReady.jsx";
import { LeaveSheet } from "./LeaveSheet.jsx";
import { Ringing } from "./Ringing.jsx";
import { RunningTimers } from "./RunningTimers.jsx";
import { StepView } from "./StepView.jsx";
import { useChoices } from "./useChoices.js";
import { useSession } from "./useSession.js";
import { useTimers } from "./useTimers.js";
import { useVoice } from "./useVoice.js";

// Everything the cooking of a recipe holds: where one is, the timers, the
// voice, and the choices.
function useCooking({ recipe, steps, choices, settings }) {
  const session = useSession(recipe, steps.length);
  const timers = useTimers(session.timers, (next) =>
    session.change({ timers: next }),
  );
  const voice = useVoice(recipe.language);
  const { awake, aloud } = useChoices(choices, settings);
  const [finished, setFinished] = useState(false);

  // Each step is read when one comes to it, if this was chosen.
  const goTo = (step) => {
    timers.prepare();
    voice.stop();
    setFinished(step > steps.length);
    if (step > steps.length) {
      return;
    }
    session.change({ step });
    if (aloud.on && step > 0) {
      voice.speak(steps[step - 1]);
    }
  };
  return { session, timers, voice, awake, aloud, finished, goTo };
}

// What to take out, then one step, then the end.
function Stage({ recipe, steps, entries, amount, cooking, onFinish }) {
  const { session, timers, voice, finished, goTo } = cooking;
  if (finished) {
    return (
      <Finished
        title={recipe.title}
        onFinish={onFinish}
        onBack={() => goTo(steps.length)}
      />
    );
  }
  if (session.step === 0) {
    return (
      <GetReady {...{ recipe, entries, amount }} onStart={() => goTo(1)} />
    );
  }
  return (
    <StepView
      key={session.step}
      {...{ recipe, steps, entries, amount, timers, voice, goTo }}
      step={session.step}
      running={session.timers.filter(({ step }) => step === session.step)}
    />
  );
}

// The way out: a timer still running would not ring, so it is asked first.
function useLeave({ back, cooking }) {
  const { session, voice, finished } = cooking;
  const [asking, setAsking] = useState(false);
  const leave = () => {
    voice.stop();
    if (finished) session.clear();
    window.location.hash = back;
  };
  return {
    ask: () => (session.timers.length > 0 ? setAsking(true) : leave()),
    sheet: asking && (
      <LeaveSheet onStay={() => setAsking(false)} onLeave={leave} />
    ),
  };
}

/**
 * The cooking of a recipe, from what to take out to "Enjoy your meal!". A
 * timer that is over takes the whole screen, whatever was shown.
 * The guided tour, `tourEntry`, is offered before the first step only, and
 * not while a timer runs: it would ring behind the tour.
 * @param {{recipe: object, steps: string[], entries: object[],
 *   amount: object, back: string, choices: {awake: boolean, aloud: boolean},
 *   settings: object|null}} props The recipe, its steps, the ingredients that
 *   name its lines, for how many it is made, the address of its sheet, and the
 *   choices kept.
 */
export function Cooking({ recipe, steps, entries, amount, back, ...rest }) {
  const cooking = useCooking({ recipe, steps, ...rest });
  const { session, timers, finished } = cooking;
  const leaving = useLeave({ back, cooking });
  if (timers.over) {
    return <Ringing timers={timers} steps={steps} />;
  }
  const shown = finished ? null : session.step;
  return (
    <div className={styles.screen}>
      <CookingHeader
        title={recipe.title}
        onClose={leaving.ask}
        menu={<CookingMenu {...cooking} text={steps[shown - 1]} />}
      />
      {shown === 0 && session.timers.length === 0 && (
        <div className={styles.help}>{rest.tourEntry}</div>
      )}
      <RunningTimers
        timers={session.timers.filter(({ step }) => step !== shown)}
        now={timers.now}
        onOpen={cooking.goTo}
      />
      <Stage
        {...{ recipe, steps, entries, amount, cooking }}
        onFinish={leaving.ask}
      />
      {leaving.sheet}
    </div>
  );
}
