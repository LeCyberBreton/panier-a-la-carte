// The two notes of the bell, in hertz, one after the other.
const NOTES = [880, 660];
const NOTE_SECONDS = 0.45;
const VOLUME = 0.5;
// The bell rings again this often until it is stopped, in milliseconds.
const EVERY = 1800;
const VIBRATION = [300, 200, 300];

function playNote(audio, frequency, at) {
  const wave = audio.createOscillator();
  const level = audio.createGain();
  wave.frequency.value = frequency;
  // From and to nearly nothing, so that the note does not click.
  level.gain.setValueAtTime(0.0001, at);
  level.gain.exponentialRampToValueAtTime(VOLUME, at + 0.02);
  level.gain.exponentialRampToValueAtTime(0.0001, at + NOTE_SECONDS - 0.05);
  wave.connect(level).connect(audio.destination);
  wave.start(at);
  wave.stop(at + NOTE_SECONDS);
}

function vibrate(pattern) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // A refused vibration is not worth a message: the screen says it too.
  }
}

// The sound of the page, allowed to play; none where the browser has none.
function awakened(audio) {
  try {
    const sound = audio ?? new AudioContext();
    sound.resume().catch(() => {});
    return sound;
  } catch {
    return null;
  }
}

/**
 * The bell of the kitchen timers, made by the device: no file to load, no
 * request (ARC-20). A browser without sound still shows that time is up.
 * @returns {{prepare: () => void, start: () => void, stop: () => void,
 *   close: () => void}} `prepare` is called while a button is touched: a
 *   browser gives no sound to a page that nobody has touched.
 */
export function createAlarm() {
  let audio = null;
  let repeat = null;

  const prepare = () => {
    audio = awakened(audio);
  };
  const ring = () => {
    vibrate(VIBRATION);
    // Notes asked while the sound is held would all come out together later.
    if (audio?.state === "running") {
      NOTES.forEach((note, index) =>
        playNote(audio, note, audio.currentTime + index * NOTE_SECONDS),
      );
    }
  };
  const stop = () => {
    if (repeat !== null) {
      clearInterval(repeat);
      repeat = null;
      vibrate(0);
    }
  };
  const start = () => {
    stop();
    prepare();
    ring();
    repeat = setInterval(ring, EVERY);
  };
  const close = () => {
    stop();
    audio?.close().catch(() => {});
    audio = null;
  };
  return { prepare, start, stop, close };
}
