import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Icon } from "./Icon.jsx";
import * as icons from "./icons/index.js";

describe("Icon", () => {
  it("is hidden from screen readers next to a word", () => {
    const { container } = render(
      <p>
        <Icon glyph={icons.Check} /> Taken
      </p>,
    );
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("gives its own name when it stands alone (DSG-13)", () => {
    render(<Icon glyph={icons.VerdictCompatible} label="Compatible" />);
    const svg = screen.getByRole("img", { name: "Compatible" });
    expect(svg).not.toHaveAttribute("aria-hidden");
  });

  it("fills the shape on demand, for a pressed star", () => {
    const { container } = render(<Icon glyph={icons.Star} filled />);
    expect(container.querySelector("svg").getAttribute("class")).toMatch(
      /filled/,
    );
  });

  it("draws every icon of the set on the same grid", () => {
    const { FOOD_ICONS, ...named } = icons;
    const every = { ...named, ...FOOD_ICONS };
    for (const [name, glyph] of Object.entries(every)) {
      const { container, unmount } = render(<Icon glyph={glyph} />);
      const svg = container.querySelector("svg");
      expect(svg, name).toHaveAttribute("viewBox", "0 0 24 24");
      expect(svg.children.length, name).toBeGreaterThan(0);
      unmount();
    }
  });
});
