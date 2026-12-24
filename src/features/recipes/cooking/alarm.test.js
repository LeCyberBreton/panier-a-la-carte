import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAlarm } from "./alarm.js";

let started;

class FakeAudio {
  state = "running";
  currentTime = 0;
  resume = async () => {};
  close = async () => {};
  createOscillator() {
    const wave = { frequency: {}, stop: vi.fn(), connect: (next) => next };
    wave.start = () => started.push(wave.frequency.value);
    return wave;
  }
  createGain() {
    const gain = {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    };
    return { gain, connect: vi.fn() };
  }
}

beforeEach(() => {
  started = [];
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete navigator.vibrate;
});

describe("the bell of the timers", () => {
  it("rings again and again until it is stopped", () => {
    vi.stubGlobal("AudioContext", FakeAudio);
    navigator.vibrate = vi.fn();
    const alarm = createAlarm();
    alarm.start();
    expect(started).toHaveLength(2);
    vi.advanceTimersByTime(4000);
    expect(started).toHaveLength(6);
    expect(navigator.vibrate).toHaveBeenCalledTimes(3);
    alarm.stop();
    vi.advanceTimersByTime(10_000);
    expect(started).toHaveLength(6);
    expect(navigator.vibrate).toHaveBeenLastCalledWith(0);
    alarm.close();
  });

  it("fails on nothing where there is neither sound nor vibration", () => {
    vi.stubGlobal("AudioContext", undefined);
    const alarm = createAlarm();
    expect(() => {
      alarm.prepare();
      alarm.start();
      vi.advanceTimersByTime(4000);
      alarm.stop();
      alarm.close();
    }).not.toThrow();
  });
});
