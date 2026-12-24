import { joinBytes } from "../../../domain/sharing/joinBytes.js";
import { MAX_SHARED_BYTES } from "../../../domain/sharing/sharedList.js";

const FORMAT = "deflate-raw";

/** @returns {boolean} Whether this browser can compress (NAV-01). */
export function canCompress() {
  try {
    return Boolean(new CompressionStream(FORMAT));
  } catch {
    return false;
  }
}

async function pass(bytes, through, limit) {
  const writer = through.writable.getWriter();
  // A failure to write shows as a failure to read, below.
  const written = writer.write(bytes).then(() => writer.close());
  written.catch(() => {});
  const reader = through.readable.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      return joinBytes(chunks);
    }
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new Error("Too large");
    }
    chunks.push(value);
  }
}

/** @param {Uint8Array} bytes @returns {Promise<Uint8Array>} Compressed. */
export const compress = (bytes) =>
  pass(bytes, new CompressionStream(FORMAT), Infinity);

/**
 * Undoes compress. A few bytes may hide a huge text: it stops at the size
 * allowed for a list (JSN-10).
 * @param {Uint8Array} bytes
 * @returns {Promise<Uint8Array>}
 */
export const decompress = (bytes) =>
  pass(bytes, new DecompressionStream(FORMAT), MAX_SHARED_BYTES);
