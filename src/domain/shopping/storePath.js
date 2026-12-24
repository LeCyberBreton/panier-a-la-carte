import { AISLES, completeOrder } from "./aisles.js";

/** Who sets the aisle order of a store: the path walked, or the user. */
export const ORDER_SOURCES = ["path", "hand"];

/** How many trips are kept for each store: the oldest ones are forgotten. */
export const KEPT_TRIPS = 8;

// Ticks closer than this were made at the same stop: their order says nothing.
const SAME_STOP_MS = 10_000;

// A pair of aisles in the wrong order weighs more than any number of moves.
const WRONG = 1000;

const middle = (numbers) => {
  const sorted = [...numbers].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[half]
    : (sorted[half - 1] + sorted[half]) / 2;
};

/**
 * Reads from the ticks of a trip when each aisle was walked. The middle one of
 * its stops counts, so that an item forgotten and fetched at the end does not
 * move its aisle.
 * @param {{aisle: string|null, at: string}[]} ticks The items taken.
 * @returns {Record<string, number>|null} The rank of each aisle, or null when
 *   nothing can be learned, as when all was ticked at once.
 */
export function readTrip(ticks) {
  const known = ticks
    .filter(({ aisle }) => AISLES.includes(aisle))
    .map(({ aisle, at }) => ({ aisle, time: Date.parse(at) }))
    .sort((a, b) => a.time - b.time);
  const stops = {};
  let stop = 0;
  known.forEach(({ aisle, time }, index) => {
    if (index > 0 && time - known[index - 1].time >= SAME_STOP_MS) {
      stop += 1;
    }
    stops[aisle] = [...(stops[aisle] ?? []), stop];
  });
  const ranks = Object.entries(stops).map(([aisle, all]) => [
    aisle,
    middle(all),
  ]);
  const differ = new Set(ranks.map(([, rank]) => rank)).size > 1;
  return differ ? Object.fromEntries(ranks) : null;
}

// How much the trips say that `a` comes after `b`: 0 unless they agree enough.
// One trip is enough for a first idea, two more than the others against it.
function against(trips, a, b, first) {
  const votes = trips
    .filter((trip) => a in trip && b in trip)
    .map((trip) => Math.sign(trip[a] - trip[b]))
    .filter((vote) => vote !== 0);
  const sum = votes.reduce((total, vote) => total + vote, 0);
  const agreed = Math.abs(sum) === votes.length;
  return sum >= (agreed ? first : 2) ? sum : 0;
}

// What it costs to walk an aisle before another one: going against the trips,
// then moving away from the current order.
function costsOf(order, trips, first) {
  return order.map((a, i) =>
    order.map((b, j) =>
      i === j ? 0 : against(trips, a, b, first) * WRONG + (i > j ? 1 : 0),
    ),
  );
}

// The cheapest way to walk every set of aisles, from the smallest set to the
// whole: a set is a number, with one bit for each aisle.
function cheapest(costs) {
  const size = costs.length;
  const best = new Array(1 << size).fill(Infinity);
  const last = new Array(1 << size).fill(0);
  best[0] = 0;
  for (let set = 0; set < best.length; set += 1) {
    for (let next = 0; next < size; next += 1) {
      if (set & (1 << next)) continue;
      const cost = costs.reduce(
        (sum, row, i) => (set & (1 << i) ? sum + row[next] : sum),
        best[set],
      );
      const bigger = set | (1 << next);
      if (cost < best[bigger]) {
        best[bigger] = cost;
        last[bigger] = next;
      }
    }
  }
  return last;
}

/**
 * The aisle order that follows the last trips best, and the current one for
 * what they do not tell.
 * @param {string[]} order The current order.
 * @param {Record<string, number>[]} trips What `readTrip` gave for each trip.
 * @param {number} [first] How many trips it takes to change a pair of aisles
 *   that no trip has contradicted: 2 for an order the user has set.
 * @returns {string[]} The new order.
 */
export function learnOrder(order, trips, first = 1) {
  const current = completeOrder(order);
  const last = cheapest(costsOf(current, trips, first));
  const walked = [];
  let set = last.length - 1;
  while (set > 0) {
    walked.unshift(current[last[set]]);
    set &= ~(1 << last[set]);
  }
  return walked;
}

/** Whether two aisle orders are the same. */
export const sameOrder = (a, b) =>
  completeOrder(a).join() === completeOrder(b).join();

/**
 * Who sets the order of a store. Until the user or a trip has decided, an
 * order that is not the default one was set by hand.
 * @param {{aisleOrder: string[], orderBy?: "path"|"hand"|null}} store
 * @returns {"path"|"hand"}
 */
export const orderSource = ({ aisleOrder, orderBy }) =>
  orderBy ?? (sameOrder(aisleOrder, AISLES) ? "path" : "hand");
