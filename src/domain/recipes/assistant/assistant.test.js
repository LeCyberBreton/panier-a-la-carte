import { describe, expect, it } from "vitest";

import { readAssistantAnswer } from "./assistantAnswer.js";
import { assistantRequest } from "./assistantRequest.js";

const CHOICES = {
  language: "en",
  meals: ["lunch", "dinner"],
  servings: 4,
  maxPrep: 20,
  maxCook: null,
  exclusions: ["onion", "garlic"],
  other: "no nuts",
};

const ANSWER = {
  title: "Carrot soup",
  servings: 4,
  meals: ["lunch"],
  prepMinutes: 15,
  cookMinutes: 20,
  restMinutes: null,
  ingredients: [
    { quantity: 600, unit: "g", name: "carrots" },
    { quantity: null, unit: null, name: "salt" },
  ],
  steps: ["Peel.", "Cook."],
  seasons: ["winter"],
  equipment: [],
  portable: false,
  fodmap: "low",
};
const pasted = (data) =>
  `Here it is:\n\`\`\`json\n${JSON.stringify(data)}\n\`\`\`\nEnjoy!`;

describe("the request to an assistant (REC-20, REC-21)", () => {
  it("says the meals, servings, times, exclusions and format asked", () => {
    const text = assistantRequest(CHOICES);
    expect(text).toContain("Write one original recipe for: lunch, dinner.");
    expect(text).toContain("Follow French meal habits.");
    expect(text).toContain("Servings: 4.");
    expect(text).toContain("Preparation at most 20 minutes.");
    expect(text).not.toContain("Cooking at most");
    expect(text).toContain("Never use these ingredients: onion, garlic.");
    expect(text).toContain("Other constraints: no nuts");
    expect(text).toContain('"ingredients"');
    expect(text).toContain("before cooking");
  });

  it("is written in French when asked", () => {
    const text = assistantRequest({
      ...CHOICES,
      language: "fr",
      exclusions: [],
    });
    expect(text).toContain("Écris une recette originale pour");
    expect(text).not.toContain("N'utilise jamais");
  });

  it("asks for a goûter, rather sweet, when the meal is a snack", () => {
    const text = assistantRequest({
      ...CHOICES,
      language: "fr",
      meals: ["snack"],
    });
    expect(text).toContain(
      "Écris une recette originale pour: un goûter à la française (collation de l'après-midi, plutôt sucrée",
    );
    expect(text).toContain("Respecte les habitudes de repas en France.");
  });
});

describe("the answer of an assistant (REC-23, REC-24)", () => {
  it("reads a recipe in a code block, ignoring any opinion", () => {
    const result = readAssistantAnswer(pasted(ANSWER));
    expect(result).toEqual({
      ok: true,
      recipe: {
        title: "Carrot soup",
        servings: 4,
        prepMinutes: 15,
        cookMinutes: 20,
        restMinutes: null,
        ingredients: ["600 g carrots", "salt"],
        steps: "Peel.\nCook.",
        meals: ["lunch"],
        seasons: ["winter"],
        equipment: [],
        portable: false,
      },
    });
  });

  it("fills what is optional: all year, no equipment, not portable", () => {
    const { seasons, equipment, portable, ...rest } = ANSWER;
    const { recipe } = readAssistantAnswer(JSON.stringify(rest));
    expect(recipe).toMatchObject({
      seasons: ["spring", "summer", "autumn", "winter"],
      equipment: [],
      portable: false,
    });
    expect([seasons, equipment, portable]).toHaveLength(3);
  });

  it("refuses an answer with a precise reason", () => {
    expect(readAssistantAnswer("I cannot help.")).toEqual({
      ok: false,
      error: "noJson",
    });
    expect(readAssistantAnswer("{ title: soup }")).toEqual({
      ok: false,
      error: "badJson",
    });
    const cases = [
      [{ title: "" }, "title"],
      [{ meals: ["brunch"] }, "meals"],
      [{ prepMinutes: "15" }, "prepMinutes"],
      [{ ingredients: [] }, "ingredients"],
      [{ ingredients: [{ quantity: -1, name: "salt" }] }, "ingredients"],
      [{ seasons: ["monsoon"] }, "seasons"],
    ];
    for (const [change, field] of cases) {
      expect(
        readAssistantAnswer(JSON.stringify({ ...ANSWER, ...change })),
        field,
      ).toEqual({
        ok: false,
        error: "field",
        field,
      });
    }
  });
});
