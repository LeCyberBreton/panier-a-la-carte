import { describe, expect, it } from "vitest";

import {
  createCollector,
  FRAME_BYTES,
  MAX_FRAMES,
  splitFrames,
} from "./codeFrames.js";

const bytesOf = (length, seed = 7) =>
  Uint8Array.from({ length }, (_, index) => (index * seed) % 251);

describe("splitFrames", () => {
  it("fills each code and no more", () => {
    const frames = splitFrames(bytesOf(1000));
    expect(frames.map(({ length }) => length)).toEqual([412, 412, 203]);
    expect(frames[0]).toHaveLength(FRAME_BYTES);
  });

  it("gives up when there would be too many codes", () => {
    expect(splitFrames(bytesOf(403 * MAX_FRAMES))).toHaveLength(MAX_FRAMES);
    expect(splitFrames(bytesOf(403 * MAX_FRAMES + 1))).toBeNull();
  });
});

describe("createCollector", () => {
  it("puts the list together, whatever the order and the repeats", () => {
    const bytes = bytesOf(1000);
    const [one, two, three] = splitFrames(bytes);
    const { add } = createCollector();
    expect(add(three)).toEqual({ status: "partial", got: 1, total: 3 });
    expect(add(three)).toEqual({ status: "partial", got: 1, total: 3 });
    expect(add(one)).toMatchObject({ got: 2 });
    expect(add(two)).toEqual({ status: "complete", got: 3, total: 3, bytes });
  });

  it("starts over with the codes of another list", () => {
    const { add } = createCollector();
    const [first] = splitFrames(bytesOf(1000));
    const other = bytesOf(1000, 11);
    const [one, two, three] = splitFrames(other);
    add(first);
    expect(add(two)).toMatchObject({ got: 1 });
    add(three);
    expect(add(one)).toMatchObject({ status: "complete", bytes: other });
  });

  it("reads everything again when a part was misread", () => {
    const { add } = createCollector();
    const bytes = bytesOf(500);
    const [one, two] = splitFrames(bytes);
    const wrong = Uint8Array.from(one);
    wrong[20] ^= 1;
    add(wrong);
    expect(add(two)).toEqual({ status: "partial", got: 0, total: 2 });
    add(one);
    expect(add(two)).toMatchObject({ status: "complete", bytes });
  });

  it("tells a code of another application or of a newer version", () => {
    const { add } = createCollector();
    const [frame] = splitFrames(bytesOf(10));
    expect(add(new TextEncoder().encode("https://example.org"))).toEqual({
      status: "foreign",
    });
    expect(add(new Uint8Array())).toEqual({ status: "foreign" });
    const newer = Uint8Array.from(frame);
    newer[2] = 2;
    expect(add(newer)).toEqual({ status: "newer" });
    const outside = Uint8Array.from(frame);
    outside[3] = 1;
    expect(add(outside)).toEqual({ status: "foreign" });
  });
});
