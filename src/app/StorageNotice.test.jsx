import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";

import { createI18n } from "../i18n/createI18n.js";
import english from "../i18n/en/common.json";
import { StorageNotice } from "./StorageNotice.jsx";

function renderNotice(props) {
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <StorageNotice
        unavailable={false}
        nearlyFull={false}
        saveFailed={false}
        {...props}
      />
    </I18nextProvider>,
  );
}

describe("StorageNotice", () => {
  it("stays empty while the storage works", () => {
    renderNotice({});
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("explains that the data cannot be kept", () => {
    renderNotice({ unavailable: true });
    expect(screen.getByText(english.storage.unavailable)).toBeInTheDocument();
  });

  it("warns that the storage is nearly full", () => {
    renderNotice({ nearlyFull: true });
    expect(screen.getByText(english.storage.nearlyFull)).toBeInTheDocument();
  });

  it("says when the settings could not be saved", () => {
    renderNotice({ saveFailed: true });
    expect(screen.getByText(english.storage.saveFailed)).toBeInTheDocument();
  });

  it("does not add a second message when nothing can be saved anyway", () => {
    renderNotice({ unavailable: true, saveFailed: true });
    expect(
      screen.queryByText(english.storage.saveFailed),
    ).not.toBeInTheDocument();
  });
});
