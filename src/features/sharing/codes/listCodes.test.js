import decodeQR from "qr/decode.js";
import { describe, expect, it } from "vitest";

import { createCollector } from "../../../domain/sharing/codeFrames.js";
import { parseSharedList } from "../../../domain/sharing/parseSharedList.js";
import { sampleList } from "../../../domain/sharing/sharedList.fixture.js";
import { MAX_SHARED_BYTES } from "../../../domain/sharing/sharedList.js";
import { compress } from "./compress.js";
import { drawCode } from "./drawCode.js";
import { bytesToListText, listToFrames } from "./listCodes.js";

// Paints a code as a camera would see it, four pixels for each square.
function picture({ size, path }) {
  const zoom = 4;
  const width = size * zoom;
  const data = new Uint8ClampedArray(width * width * 4).fill(255);
  for (const [, x, y] of path.matchAll(/M(\d+) (\d+)/g)) {
    for (let row = 0; row < zoom; row += 1) {
      const start = ((y * zoom + row) * width + x * zoom) * 4;
      for (let pixel = start; pixel < start + zoom * 4; pixel += 4) {
        data.fill(0, pixel, pixel + 3);
      }
    }
  }
  return { data, width, height: width };
}
const see = (code) =>
  Uint8Array.from(
    decodeQR(picture(code), {
      textDecoder: (bytes) => String.fromCharCode(...bytes),
    }),
    (letter) => letter.charCodeAt(0),
  );

describe("a list through its codes", () => {
  it("arrives whole, prices included (JSN-31)", async () => {
    const file = sampleList(30);
    const frames = await listToFrames(file);
    expect(frames.length).toBeGreaterThan(1);
    const collector = createCollector();
    const read = frames.map((frame) => collector.add(see(drawCode(frame))));
    expect(read.at(-1).status).toBe("complete");
    const text = await bytesToListText(read.at(-1).bytes);
    expect(JSON.parse(text)).toEqual(file);
    expect(parseSharedList(text).ok).toBe(true);
  });

  it("is refused when too long for the codes", async () => {
    const file = sampleList(2);
    file.tables.shoppingItem[0].label = Array.from({ length: 6000 }, (_, i) =>
      ((i * 7919 + 13) ** 2).toString(36),
    ).join("");
    expect(await listToFrames(file)).toBeNull();
  });

  it("stops at the size allowed, whatever a few bytes hide (JSN-10)", async () => {
    const hidden = await compress(new Uint8Array(MAX_SHARED_BYTES + 1));
    expect(hidden.length).toBeLessThan(10_000);
    await expect(
      bytesToListText(Uint8Array.of(0, 0, ...hidden)),
    ).rejects.toThrow("Too large");
  });

  it("cannot be read once damaged", async () => {
    await expect(bytesToListText(Uint8Array.of(0, 1, 2, 3))).rejects.toThrow();
    await expect(bytesToListText(new Uint8Array(40))).rejects.toThrow();
  });
});
