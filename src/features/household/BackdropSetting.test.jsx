import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { createI18n } from "../../i18n/createI18n.js";
import { BackdropSetting } from "./BackdropSetting.jsx";

const show = (props) =>
  render(
    <I18nextProvider i18n={createI18n("fr")}>
      <BackdropSetting
        level="subtle"
        choose={vi.fn()}
        failed={false}
        {...props}
      />
    </I18nextProvider>,
  );

describe("BackdropSetting", () => {
  it("offers normal, subtle and none, and says the store mode stays plain", () => {
    show();
    const group = screen.getByRole("group", { name: "Fond illustré" });
    expect(screen.getByRole("radio", { name: "Discret" })).toBeChecked();
    const names = screen.getAllByRole("radio").map((radio) => radio.value);
    expect(names).toEqual(["normal", "subtle", "none"]);
    expect(group).toHaveAccessibleDescription(/mode magasin/);
  });

  it("passes on the choice, and says when it could not be kept", () => {
    const choose = vi.fn();
    show({ choose, failed: true });
    fireEvent.click(screen.getByRole("radio", { name: "Aucun" }));
    expect(choose).toHaveBeenCalledWith("none");
    expect(
      screen.getByRole("group", { name: "Fond illustré" }),
    ).toHaveAccessibleDescription(/pas pu être enregistrée/);
  });
});
