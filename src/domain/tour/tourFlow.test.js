import { describe, expect, it } from "vitest";

import {
  MAX_STEPS,
  goNext,
  goPrevious,
  isLastStep,
  shouldOffer,
  startTour,
} from "./tourFlow.js";

const tour = { id: "t", version: 1, steps: [{}, {}, {}] };

describe("tour flow", () => {
  it("starts on the first step", () => {
    expect(startTour(tour)).toEqual({ tour, index: 0 });
  });

  it("goes forward one step at a time and stops on the last one", () => {
    let position = startTour(tour);
    position = goNext(position);
    expect(position.index).toBe(1);
    position = goNext(goNext(position));
    expect(position.index).toBe(2);
    expect(isLastStep(position)).toBe(true);
  });

  it("goes back to the previous step and stops on the first one (VIS-02)", () => {
    const position = goPrevious(goNext(startTour(tour)));
    expect(position.index).toBe(0);
    expect(goPrevious(position).index).toBe(0);
  });

  it("only knows the last step when it is there", () => {
    expect(isLastStep(startTour(tour))).toBe(false);
    expect(isLastStep(startTour({ steps: [{}] }))).toBe(true);
  });

  it("does not change the position it is given", () => {
    const position = startTour(tour);
    goNext(position);
    expect(position.index).toBe(0);
  });

  it("allows six steps at most for a tour (VIS-04)", () => {
    expect(MAX_STEPS).toBe(6);
  });
});

describe("shouldOffer", () => {
  it("offers a tour that was never answered", () => {
    expect(shouldOffer(null, 1)).toBe(true);
  });

  it("does not offer again a tour that was seen or refused (VIS-09)", () => {
    expect(shouldOffer({ state: "seen", version: 1 }, 1)).toBe(false);
    expect(shouldOffer({ state: "declined", version: 1 }, 1)).toBe(false);
  });

  it("offers a tour again once it has changed (VIS-10)", () => {
    expect(shouldOffer({ state: "declined", version: 1 }, 2)).toBe(true);
  });
});
