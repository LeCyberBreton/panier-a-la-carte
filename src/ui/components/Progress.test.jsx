import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Progress } from "./Progress.jsx";

const shown = (props) =>
  render(<Progress status="Status" done={0} total={3} {...props} />).container
    .firstChild;

describe("Progress", () => {
  it("says what is left and repeats it in the bar (SIM-04)", () => {
    shown({ status: "2 left", done: 1 });
    const bar = screen.getByRole("progressbar", { name: "2 left" });
    expect(bar).toHaveAttribute("aria-valuenow", "1");
  });

  it("lights up once all is done (C5, COL-05)", () => {
    expect(shown({ done: 2 })).not.toHaveAttribute("data-complete");
    expect(shown({ done: 3 })).toHaveAttribute("data-complete");
  });

  it("does not celebrate an empty list", () => {
    expect(shown({ total: 0 })).not.toHaveAttribute("data-complete");
  });
});
