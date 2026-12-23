import { describe, expect, it } from "vitest";

import english from "./en/common.json";
import french from "./fr/common.json";

// Words the journal never uses (JRN-38, 1.4): they would say the application
// detects, diagnoses or names a cause, which it does not.
const FORBIDDEN = {
  fr: [/détect/i, /intoléran/i, /\bcause/i, /responsable/i, /coupable/i],
  en: [/detect/i, /intoleran/i, /\bcause/i, /responsible/i, /culprit/i],
};

const texts = (value) =>
  typeof value === "string" ? [value] : Object.values(value).flatMap(texts);

describe("the words of the journal (JRN-38)", () => {
  it.each([
    ["fr", french],
    ["en", english],
  ])("avoid the forbidden words in %s", (language, resources) => {
    // The text of "When to see a doctor" (SAN-07) says "whatever the cause".
    const journal = Object.fromEntries(
      Object.entries(resources.journal).filter(([key]) => key !== "signs"),
    );
    const written = [
      ...texts(journal),
      ...texts(resources.household.landmarks),
    ];
    for (const text of written) {
      for (const word of FORBIDDEN[language]) {
        expect(text, String(word)).not.toMatch(word);
      }
    }
  });
});
