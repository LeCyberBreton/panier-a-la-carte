import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { createI18n } from "../../i18n/createI18n.js";
import { BACKUP_TOUR } from "../backup/backupTour.js";
import { TourEntry } from "./TourEntry.jsx";

function show({ fresh = false, hint = false } = {}) {
  const props = {
    tour: BACKUP_TOUR,
    fresh,
    hint,
    onStart: vi.fn(),
    onHintClose: vi.fn(),
    launcherRef: { current: null },
  };
  render(
    <I18nextProvider i18n={createI18n("en")}>
      <TourEntry {...props} />
    </I18nextProvider>,
  );
  return props;
}

describe("TourEntry", () => {
  it("offers nothing in the page: the Help button starts the tour (ALG-01, VIS-03)", () => {
    const { onStart, launcherRef } = show();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    const launcher = screen.getByRole("button", {
      name: "Help, guided tour: the backup",
    });
    expect(launcherRef.current).toBe(launcher);
    fireEvent.click(launcher);
    expect(onStart).toHaveBeenCalledOnce();
  });

  it("marks a tour not seen yet, in its name too (VIS-10)", () => {
    show({ fresh: true });
    expect(
      screen.getByRole("button", {
        name: "Help, guided tour: the backup, new",
      }),
    ).toBeInTheDocument();
  });

  it("says where the tours are, and closes that message (ALG-02)", () => {
    const { onHintClose, onStart } = show({ hint: true });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Each page has a guided tour",
    );
    fireEvent.click(screen.getByRole("button", { name: "Close this message" }));
    expect(onHintClose).toHaveBeenCalledOnce();
    expect(onStart).not.toHaveBeenCalled();
  });
});
