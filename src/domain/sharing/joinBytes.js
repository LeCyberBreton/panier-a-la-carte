/**
 * Puts bytes end to end.
 * @param {Uint8Array[]} parts
 * @returns {Uint8Array}
 */
export function joinBytes(parts) {
  const size = parts.reduce((sum, { length }) => sum + length, 0);
  const all = new Uint8Array(size);
  let place = 0;
  for (const part of parts) {
    all.set(part, place);
    place += part.length;
  }
  return all;
}
