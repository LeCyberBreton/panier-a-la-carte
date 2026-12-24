import { describe, expect, it } from "vitest";

import { AISLES } from "./aisles.js";
import { learnOrder, orderSource, readTrip, sameOrder } from "./storePath.js";

// Ticks given as [aisle, seconds since the start of the trip].
const ticks = (...pairs) =>
  pairs.map(([aisle, seconds]) => ({
    aisle,
    at: new Date(Date.UTC(2026, 0, 1, 10, 0, seconds)).toISOString(),
  }));
const breadFirst = readTrip(ticks(["bakery", 0], ["vegetables", 60]));
const breadLast = readTrip(ticks(["vegetables", 0], ["bakery", 60]));

describe("readTrip", () => {
  it("ranks the aisles by the time of their ticks, in any order given", () => {
    const trip = readTrip(ticks(["drinks", 90], ["bakery", 0], ["sweet", 45]));
    expect(trip).toEqual({ bakery: 0, sweet: 1, drinks: 2 });
  });

  it("does not move an aisle for an item fetched at the end", () => {
    const trip = readTrip(
      ticks(
        ["vegetables", 0],
        ["vegetables", 20],
        ["bakery", 60],
        ["vegetables", 200],
      ),
    );
    expect(trip.vegetables).toBeLessThan(trip.bakery);
  });

  it("learns nothing from items all ticked at the end", () => {
    expect(
      readTrip(
        ticks(["bakery", 0], ["drinks", 4], ["sweet", 9], ["other", 15]),
      ),
    ).toBeNull();
  });

  it("separates two stops from ten seconds on", () => {
    expect(readTrip(ticks(["bakery", 0], ["drinks", 9]))).toBeNull();
    expect(readTrip(ticks(["bakery", 0], ["drinks", 10]))).not.toBeNull();
  });

  it("ignores unsorted items, and a trip without any tick", () => {
    expect(readTrip(ticks([null, 0], ["bakery", 60]))).toBeNull();
    expect(readTrip([])).toBeNull();
  });
});

describe("learnOrder", () => {
  it("changes nothing without a trip", () => {
    expect(learnOrder(AISLES, [])).toEqual(AISLES);
  });

  it("follows the first trip, and keeps the rest in place", () => {
    const order = learnOrder(AISLES, [breadFirst]);
    expect(order.slice(0, 2)).toEqual(["bakery", "vegetables"]);
    expect(order.slice(2)).toEqual(AISLES.slice(2));
  });

  it("puts every aisle in the order of a whole trip", () => {
    const walked = [...AISLES].reverse();
    const trip = readTrip(ticks(...walked.map((aisle, i) => [aisle, i * 30])));
    expect(learnOrder(AISLES, [trip])).toEqual(walked);
  });

  it("does not give in to one unusual trip", () => {
    const learned = learnOrder(AISLES, [breadFirst]);
    const trips = [breadFirst, breadFirst, breadLast];
    expect(learnOrder(learned, trips)).toEqual(learned);
  });

  it("changes again once the trips agree on another path", () => {
    const learned = learnOrder(AISLES, [breadFirst]);
    const trips = [breadFirst, breadLast, breadLast, breadLast];
    expect(learnOrder(learned, trips)).toEqual(AISLES);
  });

  it("waits for two trips when asked to", () => {
    expect(learnOrder(AISLES, [breadFirst], 2)).toEqual(AISLES);
    expect(learnOrder(AISLES, [breadFirst, breadFirst], 2)[0]).toBe("bakery");
  });
});

describe("orderSource", () => {
  const byHand = learnOrder(AISLES, [breadFirst]);

  it("takes an order that is not the default one as set by hand", () => {
    expect(orderSource({ aisleOrder: AISLES })).toBe("path");
    expect(orderSource({ aisleOrder: byHand, orderBy: null })).toBe("hand");
    expect(sameOrder(AISLES, byHand)).toBe(false);
  });

  it("follows what was decided", () => {
    expect(orderSource({ aisleOrder: byHand, orderBy: "path" })).toBe("path");
    expect(orderSource({ aisleOrder: AISLES, orderBy: "hand" })).toBe("hand");
  });
});
