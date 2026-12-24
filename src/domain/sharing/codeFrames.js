import { joinBytes } from "./joinBytes.js";

/** What starts each code: "PC", for this application, then the version. */
const MARK = [0x50, 0x43];
const VERSION = 1;
// The mark, the version, the place, the number of codes and the check.
const HEAD_BYTES = 9;
const CHECK_BYTES = 4;

/** What one code holds, head included: a QR code of version 15, level M. */
export const FRAME_BYTES = 412;
const PART_BYTES = FRAME_BYTES - HEAD_BYTES;

/**
 * The most codes shown in turn: beyond, following them takes over ten seconds
 * and a file is a better way.
 */
export const MAX_FRAMES = 30;

// FNV-1a, 32 bits: tells one list from another, and a list read in full from
// a damaged one. It is no protection against someone who means harm: the
// content is checked like any file.
function checkOf(bytes) {
  let hash = 0x811c9dc5;
  for (const byte of bytes) {
    hash = Math.imul(hash ^ byte, 0x01000193);
  }
  return Array.from(
    { length: CHECK_BYTES },
    (_, i) => (hash >>> (8 * i)) & 255,
  );
}

/**
 * Cuts a list into codes shown in turn.
 * @param {Uint8Array} bytes The list, compressed.
 * @returns {Uint8Array[]|null} What each code holds, or null when there would
 *   be too many.
 */
export function splitFrames(bytes) {
  const total = Math.ceil(bytes.length / PART_BYTES);
  if (total > MAX_FRAMES) {
    return null;
  }
  const check = checkOf(bytes);
  return Array.from({ length: total }, (_, index) =>
    Uint8Array.from([
      ...MARK,
      VERSION,
      index,
      total,
      ...check,
      ...bytes.subarray(index * PART_BYTES, (index + 1) * PART_BYTES),
    ]),
  );
}

function readFrame(bytes) {
  const [first, second, version, index, total] = bytes;
  if (first !== MARK[0] || second !== MARK[1] || bytes.length <= HEAD_BYTES) {
    return { problem: "foreign" };
  }
  if (version > VERSION) {
    return { problem: "newer" };
  }
  if (version !== VERSION || total > MAX_FRAMES || index >= total) {
    return { problem: "foreign" };
  }
  const check = bytes.subarray(HEAD_BYTES - CHECK_BYTES, HEAD_BYTES).join();
  return { index, total, check, part: bytes.subarray(HEAD_BYTES) };
}

/**
 * Gathers the codes of one list, read in any order. The codes of another list
 * start over: the sender showed something else.
 * @returns {{add: (bytes: Uint8Array) => {status: "foreign"|"newer"|"partial"
 *   |"complete", got?: number, total?: number, bytes?: Uint8Array}}} What each
 *   code read brings: a code of another application, of a newer version, a
 *   part of the list, or the last one, with the whole list.
 */
export function createCollector() {
  let current = null;
  return {
    add(bytes) {
      const frame = readFrame(bytes);
      if (frame.problem) {
        return { status: frame.problem };
      }
      const { index, total, check, part } = frame;
      if (current?.check !== check || current.total !== total) {
        current = { check, total, parts: new Map() };
      }
      current.parts.set(index, part);
      const got = current.parts.size;
      if (got < total) {
        return { status: "partial", got, total };
      }
      const all = joinBytes(
        Array.from({ length: total }, (_, place) => current.parts.get(place)),
      );
      if (checkOf(all).join() !== check) {
        // A part was misread: they are all read again.
        current = null;
        return { status: "partial", got: 0, total };
      }
      return { status: "complete", got, total, bytes: all };
    },
  };
}
