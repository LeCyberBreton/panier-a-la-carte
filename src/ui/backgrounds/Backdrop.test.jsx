import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Backdrop } from "./Backdrop.jsx";

const layer = (container) => container.querySelector("[aria-hidden]");

describe("Backdrop", () => {
  it("draws the background of a page, hidden from screen readers", () => {
    const { container } = render(<Backdrop page="menus" />);
    expect(layer(container)).toBeInTheDocument();
    expect(layer(container).className).toMatch(/menus/);
    expect(layer(container).className).toMatch(/subtle/);
  });

  it("follows the chosen strength", () => {
    const { container } = render(<Backdrop page="menus" level="normal" />);
    expect(layer(container).className).toMatch(/normal/);
  });

  it("draws nothing when none is wanted or the page has none", () => {
    expect(
      layer(render(<Backdrop page="menus" level="none" />).container),
    ).toBeNull();
    expect(layer(render(<Backdrop page={null} />).container)).toBeNull();
  });
});
