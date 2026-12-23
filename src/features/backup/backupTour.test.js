import { describe, expect, it } from "vitest";

import { MAX_STEPS } from "../../domain/tour/tourFlow.js";
import english from "../../i18n/en/common.json";
import french from "../../i18n/fr/common.json";
import { BACKUP_TOUR } from "./backupTour.js";

describe("the backup tour", () => {
  it("has no more steps than a tour should (VIS-04)", () => {
    expect(BACKUP_TOUR.steps.length).toBeGreaterThan(0);
    expect(BACKUP_TOUR.steps.length).toBeLessThanOrEqual(MAX_STEPS);
  });

  it("has a version, which is raised to offer the tour again (VIS-10)", () => {
    expect(Number.isInteger(BACKUP_TOUR.version)).toBe(true);
    expect(BACKUP_TOUR.version).toBeGreaterThanOrEqual(1);
  });

  it.each([
    ["French", french],
    ["English", english],
  ])("has every text in %s (VIS-07)", (language, texts) => {
    const tour = texts.tours.backup;
    expect(tour.name).toBeTruthy();
    BACKUP_TOUR.steps.forEach((step, index) => {
      const written = tour[`step${index + 1}`];
      expect(written?.title, `step ${index + 1} title`).toBeTruthy();
      expect(written?.body, `step ${index + 1} body`).toBeTruthy();
      expect(Boolean(written.example), `step ${index + 1} example`).toBe(
        Boolean(step.example),
      );
    });
  });

  it("explains each step in a few words, with a made-up sample only", () => {
    const sample = english.tours.backup.step2.example;
    expect(sample).toMatch(/^sauvegarde-\d{4}-\d{2}-\d{2}\.json\.txt$/);
    for (const language of [french, english]) {
      for (const key of Object.keys(language.tours.backup)) {
        const step = language.tours.backup[key];
        if (step.body) {
          expect(step.body.length).toBeLessThan(260);
        }
      }
    }
  });
});
