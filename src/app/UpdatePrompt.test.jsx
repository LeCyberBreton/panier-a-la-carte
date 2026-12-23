import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18n } from "../i18n/createI18n.js";
import english from "../i18n/en/common.json";
import { UpdatePrompt } from "./UpdatePrompt.jsx";

// The real module needs a browser with service workers.
const worker = vi.hoisted(() => ({ update: vi.fn() }));
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: (options) => {
    const [needRefresh, setNeedRefresh] = useState(false);
    // Lets the tests play the part of the browser.
    worker.options = options;
    worker.announce = setNeedRefresh;
    return {
      needRefresh: [needRefresh, setNeedRefresh],
      updateServiceWorker: worker.update,
    };
  },
}));

function renderPrompt() {
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <UpdatePrompt />
    </I18nextProvider>,
  );
}

const button = (name) => screen.queryByRole("button", { name });

describe("UpdatePrompt", () => {
  beforeEach(() => worker.update.mockClear());

  it("stays silent while there is nothing to say", () => {
    renderPrompt();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("offers a new version without applying it", () => {
    renderPrompt();
    act(() => worker.announce(true));
    expect(screen.getByText(english.update.message)).toBeInTheDocument();
    expect(worker.update).not.toHaveBeenCalled();
  });

  it("applies the new version when the user accepts", () => {
    renderPrompt();
    act(() => worker.announce(true));
    fireEvent.click(button(english.update.accept));
    expect(worker.update).toHaveBeenCalledOnce();
  });

  it("closes without updating when the user postpones", () => {
    renderPrompt();
    act(() => worker.announce(true));
    fireEvent.click(button(english.update.later));
    expect(button(english.update.accept)).not.toBeInTheDocument();
    expect(worker.update).not.toHaveBeenCalled();
  });

  it("says what to do when offline support fails", () => {
    renderPrompt();
    act(() => worker.options.onRegisterError(new Error("refused")));
    expect(screen.getByText(english.offline.failed)).toBeInTheDocument();
  });
});
