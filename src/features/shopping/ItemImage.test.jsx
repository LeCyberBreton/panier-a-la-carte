import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FOOD_PICTURES } from "../../domain/shopping/foods.js";
import { FOOD_ICONS } from "../../ui/icons/index.js";
import { ItemImage } from "./ItemImage.jsx";

const drawn = (item) =>
  render(<ItemImage item={item} />).container.firstChild.dataset.drawn;

describe("the drawing of an item (SIM-01)", () => {
  it("has a drawing for every everyday item", () => {
    for (const picture of FOOD_PICTURES) {
      expect(FOOD_ICONS[picture], picture).toBeDefined();
    }
  });

  it("shows the item, else its aisle, and is hidden from screen readers", () => {
    expect(drawn({ label: "Carottes", aisle: null })).toBe("item");
    expect(drawn({ label: "Ampoule", aisle: "household" })).toBe("aisle");
    const { container } = render(<ItemImage item={{ label: "Lait" }} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden");
  });
});
