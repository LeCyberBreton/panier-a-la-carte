import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";

import { createI18n } from "../../i18n/createI18n.js";
import { FatPanel } from "./FatPanel.jsx";

const entries = [
  { id: "butter", names: { fr: "beurre", en: "butter" }, name: null },
  { id: "rice", names: { fr: "riz", en: "rice" }, name: null },
];

const show = (fat, language = "en") =>
  render(
    <I18nextProvider i18n={createI18n(language)}>
      <FatPanel fat={fat} entries={entries} />
    </I18nextProvider>,
  );

describe("FatPanel", () => {
  it("gives the total when every content is known", () => {
    show({
      grams: 10,
      complete: true,
      contributions: [{ id: "butter", grams: 10 }],
      unknown: [],
    });
    expect(
      screen.getByText("10 g of saturated fat in the portion"),
    ).toBeVisible();
    expect(screen.getByText("butter: 10 g")).toBeVisible();
  });

  it("says that the total is a minimum when a content is unknown", () => {
    show({
      grams: 10,
      complete: false,
      contributions: [{ id: "butter", grams: 10 }],
      unknown: [{ id: "rice", reason: "content" }],
    });
    expect(screen.getByText(/^At least 10 g of saturated fat/)).toBeVisible();
    expect(screen.getByText("rice: saturated fat unknown")).toBeVisible();
  });

  it("names an ingredient whose quantity cannot be converted", () => {
    show(
      {
        grams: 0,
        complete: false,
        contributions: [],
        unknown: [{ id: "rice", reason: "conversion" }],
      },
      "fr",
    );
    expect(screen.getByText(/^riz : la quantité ne peut pas/)).toBeVisible();
  });

  it("says that no ceiling is applied", () => {
    show({ grams: 0, complete: true, contributions: [], unknown: [] });
    expect(screen.getByText(/No ceiling is applied/)).toBeVisible();
  });
});
