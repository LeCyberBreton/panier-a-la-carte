import { describe, expect, it } from "vitest";

import { MAX_STEPS } from "../../domain/tour/tourFlow.js";
import english from "../../i18n/en/common.json";
import french from "../../i18n/fr/common.json";
import { INGREDIENTS_TOUR } from "./ingredientsTour.js";

describe("the ingredient catalogue tour", () => {
  it("has no more steps than a tour should (VIS-04)", () => {
    expect(INGREDIENTS_TOUR.steps.length).toBeGreaterThan(0);
    expect(INGREDIENTS_TOUR.steps.length).toBeLessThanOrEqual(MAX_STEPS);
  });

  it("has a version, which is raised to offer the tour again (VIS-10)", () => {
    expect(INGREDIENTS_TOUR.version).toBeGreaterThanOrEqual(1);
  });

  it.each([
    ["French", french],
    ["English", english],
  ])("has every text in %s, short enough to read (VIS-07)", (_, texts) => {
    const tour = texts.tours.ingredients;
    expect(tour.name).toBeTruthy();
    INGREDIENTS_TOUR.steps.forEach((step, index) => {
      const written = tour[`step${index + 1}`];
      expect(written?.title, `step ${index + 1} title`).toBeTruthy();
      expect(written.body.length).toBeLessThan(260);
      expect(Boolean(written.example)).toBe(Boolean(step.example));
    });
  });
});
