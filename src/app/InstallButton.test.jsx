import { act, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { createI18n } from "../i18n/createI18n.js";
import english from "../i18n/en/common.json";
import { InstallButton } from "./InstallButton.jsx";
import { createInstallStore, NO_INSTALL } from "./installStore.js";

function renderButton(install) {
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <InstallButton install={install} />
    </I18nextProvider>,
  );
}

// Plays the part of the browser when the app becomes installable.
function offerInstall(target) {
  const event = new Event("beforeinstallprompt", { cancelable: true });
  event.prompt = vi.fn().mockResolvedValue();
  act(() => target.dispatchEvent(event));
  return event;
}

const button = () =>
  screen.queryByRole("button", { name: english.install.button });

describe("InstallButton", () => {
  it("stays hidden while the browser cannot install the app", () => {
    renderButton(NO_INSTALL);
    expect(button()).not.toBeInTheDocument();
  });

  it("appears when the browser offers to install, and hides its own banner", () => {
    const target = new EventTarget();
    renderButton(createInstallStore(target));
    const event = offerInstall(target);
    expect(button()).toBeInTheDocument();
    expect(event.defaultPrevented).toBe(true);
  });

  it("is shown even when the offer came before the screen was drawn", () => {
    const target = new EventTarget();
    const store = createInstallStore(target);
    const event = offerInstall(target);
    renderButton(store);
    expect(button()).toBeInTheDocument();
    expect(event.prompt).not.toHaveBeenCalled();
  });

  it("opens the browser dialog on click, then goes away", () => {
    const target = new EventTarget();
    renderButton(createInstallStore(target));
    const event = offerInstall(target);
    fireEvent.click(button());
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(button()).not.toBeInTheDocument();
  });

  it("goes away once the app is installed", () => {
    const target = new EventTarget();
    renderButton(createInstallStore(target));
    offerInstall(target);
    act(() => target.dispatchEvent(new Event("appinstalled")));
    expect(button()).not.toBeInTheDocument();
  });
});
