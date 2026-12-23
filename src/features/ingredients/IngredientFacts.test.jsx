import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";

import { createI18n } from "../../i18n/createI18n.js";
import { IngredientFacts } from "./IngredientFacts.jsx";

const entry = (saturatedFat, state = "raw") => ({
  aisle: "chilled",
  unit: "g",
  state,
  allergens: [],
  diets: [],
  saturatedFat,
});
const show = (saturatedFat, state) =>
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <IngredientFacts entry={entry(saturatedFat, state)} />
    </I18nextProvider>,
  );

describe("the saturated fat on the sheet (FOY-18)", () => {
  it("gives the content with where it comes from and when", () => {
    show({ gPer100g: 12.5, source: "test-paper", date: "2026-01-03" });
    expect(screen.getByText("Saturated fat").nextSibling).toHaveTextContent(
      "12.5 g per 100 g (test-paper, read on 2026-01-03)",
    );
  });

  it("says that it is unknown, never zero (FOY-30)", () => {
    show(null);
    expect(screen.getByText("Saturated fat").nextSibling).toHaveTextContent(
      "Unknown",
    );
  });
});

describe("the weight to give (3.12)", () => {
  it("asks for the dry weight of a food that is cooked before eating", () => {
    show(null, "dry");
    expect(screen.getByText("Quantity to give").nextSibling).toHaveTextContent(
      "Dry weight, before cooking",
    );
  });

  it("asks for the drained weight of a canned food", () => {
    show(null, "canned");
    expect(screen.getByText("Quantity to give").nextSibling).toHaveTextContent(
      "Drained weight, out of the can",
    );
  });

  it("says nothing for a food weighed as bought", () => {
    show(null, "raw");
    expect(screen.queryByText("Quantity to give")).toBeNull();
  });
});
