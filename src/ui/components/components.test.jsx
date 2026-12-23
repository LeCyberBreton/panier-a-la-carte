import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Check, Users } from "../icons/index.js";
import { BottomBar } from "./BottomBar.jsx";
import { Button } from "./Button.jsx";
import { Card, LinkCard } from "./Card.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { Field } from "./Field.jsx";
import { Fold } from "./Fold.jsx";
import { Notice } from "./Notice.jsx";
import { Tag } from "./Tag.jsx";

describe("Button", () => {
  it("is a plain button unless asked to submit", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    button.click();
    expect(onClick).toHaveBeenCalled();
  });

  it("takes its name from the label when it shows an icon only", () => {
    render(<Button icon={Check} label="Take eggs" />);
    expect(screen.getByRole("button", { name: "Take eggs" })).toBeVisible();
  });

  it("keeps a name given by the screen, next to its text", () => {
    render(<Button aria-label="Delete Week">Remove</Button>);
    expect(screen.getByRole("button", { name: "Delete Week" })).toBeVisible();
  });
});

describe("Field", () => {
  it("ties the label, the control and the hint", () => {
    render(
      <Field label="Name" hint="A nickname is enough">
        {(ids) => <input {...ids} />}
      </Field>,
    );
    const input = screen.getByLabelText("Name");
    expect(input).toHaveAccessibleDescription("A nickname is enough");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("says what is wrong in place of the hint", () => {
    render(
      <Field label="Name" hint="Hint" error="Give a name">
        {(ids) => <input {...ids} />}
      </Field>,
    );
    const input = screen.getByLabelText("Name");
    expect(input).toHaveAccessibleDescription("Give a name");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});

describe("cards, tags, notices and empty states", () => {
  it("groups content in a card of the chosen element", () => {
    render(<Card as="section" aria-label="Week" />);
    expect(screen.getByRole("region", { name: "Week" })).toBeInTheDocument();
  });

  it("leads to a screen with a link card named by its text", () => {
    render(<LinkCard href="#/prices">Prices</LinkCard>);
    expect(screen.getByRole("link", { name: "Prices" })).toHaveAttribute(
      "href",
      "#/prices",
    );
  });

  it("writes a word on a tag, its icon hidden", () => {
    const { container } = render(
      <Tag icon={Check} tone="ok">
        Sourced
      </Tag>,
    );
    expect(screen.getByText("Sourced")).toBeVisible();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden");
  });

  it("shows a notice with its action", () => {
    render(<Notice action={<Button>Undo</Button>}>List removed.</Notice>);
    expect(screen.getByText("List removed.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Undo" })).toBeVisible();
  });

  it("says what is missing, and how to start", () => {
    render(
      <EmptyState icon={Users} action={<Button>Add someone</Button>}>
        Nobody yet.
      </EmptyState>,
    );
    expect(screen.getByText("Nobody yet.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Add someone" })).toBeVisible();
  });
});

describe("BottomBar", () => {
  it("marks the current entry for screen readers too", () => {
    const items = [
      { href: "#/a", text: "One", icon: Check, current: true },
      { href: "#/b", text: "Two", icon: Users, current: false },
    ];
    render(<BottomBar label="Main" items={items} />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "One" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Two" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});

describe("Fold", () => {
  it("shows its title and keeps what it holds closed until asked (LIS-01)", () => {
    render(
      <Fold title="Details" level={3}>
        <p>More</p>
      </Fold>,
    );
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      "Details",
    );
    expect(screen.getByText("More")).not.toBeVisible();
    fireEvent.click(screen.getByText("Details"));
    expect(screen.getByText("More")).toBeVisible();
  });

  it("stays open while something needs to show what is inside", () => {
    const { rerender } = render(
      <Fold title="Details" forceOpen>
        <p>More</p>
      </Fold>,
    );
    expect(screen.getByText("More")).toBeVisible();
    rerender(
      <Fold title="Details">
        <p>More</p>
      </Fold>,
    );
    expect(screen.getByText("More")).not.toBeVisible();
  });
});
