// How long the phone vibrates when an item is taken, in milliseconds.
const TICK = 15;

/**
 * A very short vibration, to feel the tick without looking at the screen
 * (I7). Many phones and browsers do not offer it: nothing happens there.
 */
export function buzz() {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(TICK);
    }
  } catch {
    // A refused vibration is not worth a message: the tick is shown anyway.
  }
}
