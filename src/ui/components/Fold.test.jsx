import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Fold } from "./Fold.jsx";
import { FoldMemoryContext } from "./foldMemory.js";

const toggle = (details, on) => {
  details.open = on;
  act(() => {
    fireEvent(details, new Event("toggle"));
  });
};

function Remembering({ saved = [], onSet = () => {}, children }) {
  const [open, setOpen] = useState(() => new Set(saved));
  const memory = {
    isOpen: (id) => open.has(id),
    set: (id, on) => {
      onSet(id, on);
      setOpen(new Set(on ? [...open, id] : [...open].filter((x) => x !== id)));
    },
  };
  return <FoldMemoryContext value={memory}>{children}</FoldMemoryContext>;
}

describe("a section that remembers (LIS-06)", () => {
  it("opens as it was left", () => {
    render(
      <Remembering saved={["menus.more"]}>
        <Fold title="More" remember="menus.more">
          Inside
        </Fold>
        <Fold title="Other" remember="menus.other">
          Hidden
        </Fold>
      </Remembering>,
    );
    const [more, other] = document.querySelectorAll("details");
    expect(more).toHaveAttribute("open");
    expect(other).not.toHaveAttribute("open");
  });

  it("tells the memory when it is opened and closed", () => {
    const onSet = vi.fn();
    render(
      <Remembering onSet={onSet}>
        <Fold title="More" remember="menus.more">
          Inside
        </Fold>
      </Remembering>,
    );
    const details = screen.getByText("More").closest("details");
    toggle(details, true);
    toggle(details, false);
    expect(onSet.mock.calls).toEqual([
      ["menus.more", true],
      ["menus.more", false],
    ]);
  });

  it("keeps to itself without a name or without a memory", () => {
    render(
      <>
        <Remembering>
          <Fold title="Nameless">Inside</Fold>
        </Remembering>
        <Fold title="Alone" remember="menus.more">
          Inside
        </Fold>
      </>,
    );
    const [nameless, alone] = document.querySelectorAll("details");
    toggle(nameless, true);
    toggle(alone, true);
    expect(nameless).toHaveAttribute("open");
    expect(alone).toHaveAttribute("open");
  });
});
