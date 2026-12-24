import { useEffect, useState } from "react";

import {
  extendTimer,
  overTimer,
  startTimer,
  stopTimer,
} from "../../../domain/recipes/cookingTimers.js";
import { createAlarm } from "./alarm.js";

// How often the time left is read again, in milliseconds.
const TICK = 250;

// The time, read again and again while something is counted, and as soon as
// the page is back: a hidden page is slowed down, or stopped, by the phone.
function useNow(counting) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!counting) {
      return undefined;
    }
    const read = () => setNow(Date.now());
    const tick = setInterval(read, TICK);
    document.addEventListener("visibilitychange", read);
    return () => {
      clearInterval(tick);
      document.removeEventListener("visibilitychange", read);
    };
  }, [counting]);
  return [now, setNow];
}

// Rings for as long as a timer is over and nobody has answered.
function useAlarm(ringing) {
  const [alarm] = useState(createAlarm);
  useEffect(() => () => alarm.close(), [alarm]);
  useEffect(() => {
    if (!ringing) {
      return undefined;
    }
    alarm.start();
    return () => alarm.stop();
  }, [alarm, ringing]);
  return alarm;
}

/**
 * The kitchen timers, several at once, and their bell.
 * @param {object[]} timers The timers of the session.
 * @param {(timers: object[]) => void} setTimers Changes them.
 * @returns {{now: number, over: object|null, prepare: () => void,
 *   start: (step: number, seconds: number) => void,
 *   extend: (timer: object, minutes: number) => void,
 *   stop: (timer: object) => void}} The time, the timer that rings, and what
 *   can be done.
 */
export function useTimers(timers, setTimers) {
  const [now, setNow] = useNow(timers.length > 0);
  const over = overTimer(timers, now);
  const alarm = useAlarm(over !== null);

  const change = (next) => {
    const time = Date.now();
    alarm.prepare();
    setNow(time);
    setTimers(next(time));
  };
  return {
    ...{ now, over },
    prepare: alarm.prepare,
    start: (step, seconds) =>
      change((time) => startTimer(timers, { step, seconds }, time)),
    extend: (timer, minutes) =>
      change((time) => extendTimer(timers, timer, minutes, time)),
    stop: (timer) => change(() => stopTimer(timers, timer)),
  };
}
