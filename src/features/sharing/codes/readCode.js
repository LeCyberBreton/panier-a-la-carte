import decodeQR from "qr/decode.js";

// The side of the picture searched, in pixels: enough for the squares of a
// code to stand apart, small enough to read several pictures a second.
const SIDE = 720;

/**
 * Prepares the reading of the codes in front of a camera. The pictures stay in
 * the memory of the page, and each replaces the one before.
 * @returns {(video: HTMLVideoElement) => Uint8Array|null} What the code in
 *   the middle of the picture holds, or null when none can be read.
 */
export function createReader() {
  const canvas = document.createElement("canvas");
  canvas.width = SIDE;
  canvas.height = SIDE;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  return (video) => {
    const { videoWidth: width, videoHeight: height } = video;
    const side = Math.min(width, height);
    if (side === 0) {
      return null;
    }
    const left = (width - side) / 2;
    const top = (height - side) / 2;
    context.drawImage(video, left, top, side, side, 0, 0, SIDE, SIDE);
    try {
      const text = decodeQR(context.getImageData(0, 0, SIDE, SIDE), {
        textDecoder: (bytes) => String.fromCharCode(...bytes),
      });
      return Uint8Array.from(text, (letter) => letter.charCodeAt(0));
    } catch {
      // Most pictures hold no readable code: the next one may.
      return null;
    }
  };
}
