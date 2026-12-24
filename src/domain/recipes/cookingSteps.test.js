import { describe, expect, it } from "vitest";

import { durationsOf, partsOf, stepsOf } from "./cookingSteps.js";

const MINUTE = 60;

describe("the steps of a recipe", () => {
  it("are its lines, without the empty ones", () => {
    expect(stepsOf("Peel.\n\n  Cook.  \r\nServe.")).toEqual([
      "Peel.",
      "Cook.",
      "Serve.",
    ]);
    expect(stepsOf(null)).toEqual([]);
    expect(stepsOf(" \n")).toEqual([]);
  });

  it("lose the number or the dash typed before them", () => {
    expect(
      stepsOf("1. Peel.\n2) Cook.\n- Serve.\nÉtape 4 : Mangez.\nStep 5: Eat."),
    ).toEqual(["Peel.", "Cook.", "Serve.", "Mangez.", "Eat."]);
  });

  it("keep a quantity that starts them", () => {
    expect(stepsOf("2 œufs, à battre.\n1.5 l of water.")).toEqual([
      "2 œufs, à battre.",
      "1.5 l of water.",
    ]);
  });
});

describe("the times of a step", () => {
  it.each([
    ["Laissez cuire 20 minutes à feu doux.", [20 * MINUTE]],
    ["Enfournez 12 à 15 minutes.", [12 * MINUTE]],
    ["Cook for 8-10 min, stirring.", [8 * MINUTE]],
    ["Laissez mijoter 2 heures.", [120 * MINUTE]],
    ["Cuisez 1 h 30 au four.", [90 * MINUTE]],
    ["Bake for 1 hour 15 minutes.", [75 * MINUTE]],
    ["Attendez 1,5 heure.", [90 * MINUTE]],
    ["Cook for 30 more minutes.", [30 * MINUTE]],
    ["Mixez 30 secondes.", [30]],
    ["Carottes 5 minutes, puis épinards 2 minutes.", [300, 120]],
    ["Dorez 3 minutes, tournez, encore 3 minutes.", [180]],
  ])("%s", (step, expected) => {
    expect(durationsOf(step)).toEqual(expected);
  });

  it.each([
    "Préchauffez le four à 180 °C.",
    "Ajoutez 10 cl d’eau et 2 herbes.",
    "Attendez 1/2 heure.",
    "Comptez 0 minute.",
    "Laissez mariner 72 heures.",
    "Coupez 4 haricots.",
  ])("finds none in: %s", (step) => {
    expect(durationsOf(step)).toEqual([]);
  });

  it("cuts the step without losing a letter", () => {
    expect(partsOf("Cuire 5 minutes, saler.")).toEqual([
      { text: "Cuire ", seconds: null },
      { text: "5 minutes", seconds: 300 },
      { text: ", saler.", seconds: null },
    ]);
  });
});
