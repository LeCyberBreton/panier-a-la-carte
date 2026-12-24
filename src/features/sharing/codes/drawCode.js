import { encodeQR } from "qr";

import { FRAME_BYTES } from "../../../domain/sharing/codeFrames.js";

// Every code has the same size, so that the picture does not jump from one to
// the next. FRAME_BYTES is what such a code holds.
const OPTIONS = {
  version: 15,
  ecc: "medium",
  encoding: "byte",
  // The white edge a reader needs, in squares.
  border: 4,
  // The library takes a text: one letter stands for one byte.
  textEncoder: (text) =>
    Uint8Array.from(text, (letter) => letter.charCodeAt(0)),
};

/**
 * Draws the content of a code.
 * @param {Uint8Array} bytes At most FRAME_BYTES.
 * @returns {{size: number, path: string}} The side in squares, and the path
 *   of the dark ones for an SVG drawing.
 */
export function drawCode(bytes) {
  if (bytes.length > FRAME_BYTES) {
    throw new Error("Too much for one code");
  }
  const rows = encodeQR(String.fromCharCode(...bytes), "raw", OPTIONS);
  const path = rows
    .flatMap((row, y) =>
      row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")),
    )
    .join("");
  return { size: rows.length, path };
}
