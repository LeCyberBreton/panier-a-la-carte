import { splitFrames } from "../../../domain/sharing/codeFrames.js";
import { packList, unpackList } from "../../../domain/sharing/packList.js";
import { compress, decompress } from "./compress.js";

// The number of identifiers, on two bytes, then the identifiers.
const COUNT_BYTES = 2;
const ID_BYTES = 16;
const HEX = 16;

const idToBytes = (id) =>
  id
    .replaceAll("-", "")
    .match(/../g)
    .map((pair) => parseInt(pair, HEX));

function bytesToId(bytes) {
  const hex = Array.from(bytes, (byte) => byte.toString(HEX).padStart(2, "0"));
  return hex
    .join("")
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

/**
 * Turns a shared list into the content of the codes to show in turn.
 * @param {object} file What buildSharedList made.
 * @returns {Promise<Uint8Array[]|null>} Null when the list is too long.
 */
export async function listToFrames(file) {
  const { ids, text } = packList(file);
  const rest = await compress(new TextEncoder().encode(text));
  const count = [ids.length >> 8, ids.length & 255];
  return splitFrames(
    Uint8Array.from([...count, ...ids.flatMap(idToBytes), ...rest]),
  );
}

/**
 * Puts back the text of the file from the codes read. It is then checked like
 * any file received (JSN-11).
 * @param {Uint8Array} bytes What the codes hold, put together.
 * @returns {Promise<string>} The text; it throws when it cannot be read.
 */
export async function bytesToListText(bytes) {
  const count = (bytes[0] << 8) | bytes[1];
  const end = COUNT_BYTES + count * ID_BYTES;
  const ids = Array.from({ length: count }, (_, index) => {
    const start = COUNT_BYTES + index * ID_BYTES;
    return bytesToId(bytes.subarray(start, start + ID_BYTES));
  });
  const text = new TextDecoder().decode(await decompress(bytes.subarray(end)));
  return unpackList({ ids, text });
}
