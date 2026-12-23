import { describe, expect, it } from "vitest";

import {
  MAX_LABEL,
  MAX_SYMPTOMS,
  cleanSymptoms,
  isCustomScores,
  isSymptom,
  offeredSymptoms,
  scoresOfPerson,
} from "./symptoms.js";

const symptom = (id, label, hidden = false) => ({ id, label, hidden });
const person = {
  symptoms: [symptom("a", "Nausea"), symptom("b", "Fatigue", true)],
};

describe("personal symptoms (JRN-03, J2)", () => {
  it("offer the shown ones, and a hidden one only while it has a score", () => {
    const ids = (noted) => offeredSymptoms(person, noted).map(({ id }) => id);
    expect(ids({})).toEqual(["a"]);
    expect(ids({ b: 0 })).toEqual(["a", "b"]);
    expect(offeredSymptoms(undefined, {})).toEqual([]);
  });

  it("keep, once the person changes, only the scores of its own symptoms", () => {
    expect(scoresOfPerson(person, { a: 3, z: 5 })).toEqual({ a: 3 });
    expect(scoresOfPerson(undefined, { a: 3 })).toEqual({});
  });

  it("clean the names, the empty ones, the repeats and the excess", () => {
    const long = "x".repeat(MAX_LABEL + 5);
    expect(
      cleanSymptoms([
        symptom("a", "  Nausea "),
        symptom("b", "   "),
        symptom("a", "Again"),
        symptom("c", long),
      ]),
    ).toEqual([symptom("a", "Nausea"), symptom("c", "x".repeat(MAX_LABEL))]);
    const many = Array.from({ length: MAX_SYMPTOMS + 3 }, (_, i) =>
      symptom(`s${i}`, `Name ${i}`),
    );
    expect(cleanSymptoms(many)).toHaveLength(MAX_SYMPTOMS);
  });

  it("are checked when read from a file", () => {
    expect(isSymptom(symptom("a", "Nausea"))).toBe(true);
    expect(isSymptom({ id: "a", label: "Nausea" })).toBe(false);
    expect(isCustomScores({ a: 0, b: 10 })).toBe(true);
    expect(isCustomScores({ a: 11 })).toBe(false);
    expect(isCustomScores({ a: 2.5 })).toBe(false);
  });
});
