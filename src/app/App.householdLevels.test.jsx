import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { randomId } from "../data/records.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (hash) => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n("en")}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

describe("the household screen in two levels (LIS-01)", () => {
  it("has the household for the people, and the rest under More (P13)", async () => {
    const people = mount("#/household");
    await screen.findByRole("heading", { name: "Who eats at home?" });
    expect(screen.queryByRole("link", { name: /^Settings/ })).toBeNull();
    people.unmount();
    mount("#/more");
    for (const [name, href] of [
      [/^Household/, "#/household"],
      [/^Journal/, "#/journal"],
      [/^Prices and spending/, "#/prices"],
      [/^Foods/, "#/ingredients"],
      [/^Receive a list/, "#/receive"],
      [/^Settings/, "#/household/settings"],
      [/^Stores/, "#/household/stores"],
      [/^Backup/, "#/household/backup"],
      [/^About/, "#/household/about"],
    ]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    }
    expect(screen.queryByLabelText("Language")).toBeNull();
  });

  it("keeps the rare settings, the restore and the sources closed", async () => {
    const { unmount } = mount("#/household/settings");
    await screen.findByText("Prices and budget settings");
    expect(screen.getByLabelText("Language")).toBeVisible();
    expect(
      within(screen.getByRole("main")).getByRole("link", { name: "More" }),
    ).toHaveAttribute("href", "#/more");
    expect(
      screen.getByLabelText(/Price change threshold|Budget/i),
    ).not.toBeVisible();
    unmount();
    const backup = mount("#/household/backup");
    expect(
      await screen.findByRole("button", { name: "Download a backup" }),
    ).toBeVisible();
    expect(screen.getByText("Check")).not.toBeVisible();
    backup.unmount();
    mount("#/household/about");
    expect(await screen.findByText(/Ciqual French food/)).not.toBeVisible();
  });

  it("always shows the notice that the values are not validated (SAN-04)", async () => {
    mount("#/household/about");
    expect(
      await screen.findByText(/not validated by a health professional/i),
    ).toBeVisible();
  });

  it("opens the restore on request, and while the backup tour runs", async () => {
    mount("#/household/backup");
    fireEvent.click(await screen.findByText("Restore a backup"));
    expect(screen.getByText("Check")).toBeVisible();
    fireEvent.click(screen.getByText("Restore a backup"));
    await waitFor(() => expect(screen.getByText("Check")).not.toBeVisible());
    fireEvent.click(
      screen.getByRole("button", { name: /^Help, guided tour: the backup/ }),
    );
    expect(screen.getByText("Check")).toBeVisible();
  });
});
