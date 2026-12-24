// The first letter of a text says what it stands for. A text that starts with
// one of these letters is written after the quote.
const ID = "~";
const TIME = "@";
const MISSING = "!";
const QUOTE = "'";
const MARKS = [ID, TIME, MISSING, QUOTE];
const RADIX = 36;
const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/;

const isTime = (text) => {
  const time = Date.parse(text);
  return !Number.isNaN(time) && new Date(time).toISOString() === text;
};
const readNumber = (text) => {
  const value = parseInt(text, RADIX);
  if (Number.isNaN(value)) {
    throw new Error("Damaged number");
  }
  return value;
};

// Applies a change to every value inside lists and objects.
function deep(change, value) {
  if (Array.isArray(value)) {
    return value.map((one) => deep(change, one));
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, one]) => [key, deep(change, one)]),
    );
  }
  return change(value);
}

/**
 * Shortens the values of a list. Identifiers are kept apart, once each, and a
 * date is the gap since the one before: neighbours look alike, which the
 * compression then takes advantage of.
 * @returns {{ids: string[], shorten: (value: unknown) => unknown}} The
 *   identifiers met, filled along the way, and what shortens a value.
 */
export function createShortener() {
  const ids = [];
  const places = new Map();
  let lastPlace = -1;
  let lastTime = 0;
  const shortId = (id) => {
    if (!places.has(id)) {
      places.set(id, ids.length);
      ids.push(id);
    }
    const gap = places.get(id) - lastPlace;
    lastPlace = places.get(id);
    return `${ID}${gap.toString(RADIX)}`;
  };
  const shortTime = (text) => {
    const time = Date.parse(text);
    const gap = time - lastTime;
    lastTime = time;
    return `${TIME}${gap.toString(RADIX)}`;
  };
  const shortenOne = (value) => {
    if (value === undefined) {
      return MISSING;
    }
    if (typeof value !== "string") {
      return value;
    }
    if (UUID.test(value)) {
      return shortId(value);
    }
    if (isTime(value)) {
      return shortTime(value);
    }
    return MARKS.includes(value[0]) ? `${QUOTE}${value}` : value;
  };
  return { ids, shorten: (value) => deep(shortenOne, value) };
}

/**
 * Puts back what createShortener shortened, value by value in the same order.
 * @param {string[]} ids The identifiers kept apart.
 * @returns {(value: unknown) => unknown} What restores a value. It throws on
 *   a value that createShortener never writes.
 */
export function createRestorer(ids) {
  let lastPlace = -1;
  let lastTime = 0;
  const readers = {
    [ID]: (text) => {
      lastPlace += readNumber(text);
      if (!(lastPlace in ids)) {
        throw new Error("Unknown identifier");
      }
      return ids[lastPlace];
    },
    [TIME]: (text) => {
      lastTime += readNumber(text);
      return new Date(lastTime).toISOString();
    },
    [MISSING]: () => undefined,
    [QUOTE]: (text) => text,
  };
  const restoreOne = (value) => {
    const isMarked = typeof value === "string" && MARKS.includes(value[0]);
    return isMarked ? readers[value[0]](value.slice(1)) : value;
  };
  return (value) => deep(restoreOne, value);
}
