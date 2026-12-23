/**
 * Numbers from a seed, always the same for the same seed (mulberry32), so
 * that the same data and seed give the same menus (2.2).
 * @param {number} seed A whole number.
 * @returns {() => number} Numbers from 0 up to, not including, 1.
 */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** @returns {number} A new seed for a week. */
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
