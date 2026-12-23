import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { IconAction } from "./IconAction.jsx";

describe("IconAction", () => {
  it("shows the icon alone and reads the full name (SIM-13)", () => {
    const onClick = vi.fn();
    render(<IconAction kind="remove" label="Delete Lou" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Delete Lou" });
    expect(button).toHaveTextContent("");
    expect(button).toHaveAttribute("title", "Delete Lou");
    button.click();
    expect(onClick).toHaveBeenCalled();
  });

  it("is a link when it leads to another screen", () => {
    render(<IconAction kind="edit" label="Edit Soup" href="#/recipes/1" />);
    expect(screen.getByRole("link", { name: "Edit Soup" })).toHaveAttribute(
      "href",
      "#/recipes/1",
    );
  });
});
