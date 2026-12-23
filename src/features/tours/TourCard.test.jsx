import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { createI18n } from "../../i18n/createI18n.js";
import english from "../../i18n/en/common.json";
import { BACKUP_TOUR } from "../backup/backupTour.js";
import { TourCard } from "./TourCard.jsx";

const text = english.tours.backup;

function card(props) {
  return (
    <I18nextProvider i18n={createI18n("en")}>
      <div data-tour="backup-export">A real control</div>
      <div data-tour="backup-import">Another one</div>
      <TourCard {...props} />
    </I18nextProvider>
  );
}

function show(index = 0, handlers = {}) {
  const props = {
    active: index === null ? null : { tour: BACKUP_TOUR, index },
    onNext: vi.fn(),
    onPrevious: vi.fn(),
    onQuit: vi.fn(),
    ...handlers,
  };
  const { rerender } = render(card(props));
  props.goTo = (next) =>
    rerender(card({ ...props, active: { tour: BACKUP_TOUR, index: next } }));
  props.close = () => rerender(card({ ...props, active: null }));
  return props;
}

describe("TourCard", () => {
  it("shows nothing while no tour runs", () => {
    show(null);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("is a dialog named by the title of the step, with its position", () => {
    show(0);
    const dialog = screen.getByRole("dialog", { name: text.step1.title });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Step 1 of 6")).toBeInTheDocument();
    expect(screen.getByText(text.step1.body)).toBeInTheDocument();
  });

  it("moves the focus into the card when it opens", () => {
    show(0);
    expect(screen.getByRole("dialog")).toHaveFocus();
  });

  it("cannot go back from the first step, and goes forward", () => {
    const { onNext, onPrevious } = show(0);
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onNext).toHaveBeenCalledOnce();
    expect(onPrevious).not.toHaveBeenCalled();
  });

  it("goes back from a later step (VIS-02)", () => {
    const { onPrevious } = show(2);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onPrevious).toHaveBeenCalledOnce();
  });

  it("offers to finish on the last step", () => {
    const { onNext, onQuit } = show(5);
    expect(
      screen.queryByRole("button", { name: "Next" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect(onQuit).toHaveBeenCalledOnce();
    expect(onNext).not.toHaveBeenCalled();
  });

  it("can be quit from any step, by the button or by Escape (VIS-02)", () => {
    const { onQuit } = show(2);
    fireEvent.click(screen.getByRole("button", { name: "Quit the tour" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onQuit).toHaveBeenCalledTimes(2);
  });

  it("ignores the other keys", () => {
    const { onQuit } = show(0);
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onQuit).not.toHaveBeenCalled();
  });

  it("shows a made-up example only on the steps that have one", () => {
    show(1);
    expect(screen.getByText(text.step2.example)).toBeInTheDocument();
    expect(screen.getByText(english.tour.example)).toBeInTheDocument();
  });

  it("has no example on a step without one", () => {
    show(0);
    expect(screen.queryByText(english.tour.example)).not.toBeInTheDocument();
  });

  it("outlines the control of the step and brings it into view", () => {
    show(0);
    const control = screen.getByText("A real control");
    expect(control).toHaveAttribute("data-tour-active", "true");
    expect(control.scrollIntoView).toHaveBeenCalledWith({
      block: "start",
      behavior: "smooth",
    });
  });

  it("does not animate when the system asks for reduced motion (ACC-07)", () => {
    window.matchMedia = vi.fn(() => ({ matches: true }));
    show(0);
    const control = screen.getByText("A real control");
    expect(control.scrollIntoView).toHaveBeenCalledWith({
      block: "start",
      behavior: "auto",
    });
  });

  it("moves the outline from one control to the next", () => {
    const { goTo } = show(0);
    const first = screen.getByText("A real control");
    const second = screen.getByText("Another one");
    expect(first).toHaveAttribute("data-tour-active", "true");
    expect(second).not.toHaveAttribute("data-tour-active");

    goTo(2);
    expect(first).not.toHaveAttribute("data-tour-active");
    expect(second).toHaveAttribute("data-tour-active", "true");
  });

  it("takes the outline off when the step has no target, or the tour ends", () => {
    const { goTo, close } = show(0);
    const control = screen.getByText("A real control");
    goTo(3);
    expect(control).not.toHaveAttribute("data-tour-active");
    goTo(0);
    expect(control).toHaveAttribute("data-tour-active");
    close();
    expect(control).not.toHaveAttribute("data-tour-active");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("draws no outline for a step without a target", () => {
    show(3);
    expect(document.querySelector("[data-tour-active]")).toBeNull();
    expect(
      screen.getByRole("dialog", { name: text.step4.title }),
    ).toBeInTheDocument();
  });

  it("still explains a step whose target is not on screen", () => {
    render(
      <I18nextProvider i18n={createI18n("en")}>
        <TourCard
          active={{ tour: BACKUP_TOUR, index: 0 }}
          onNext={vi.fn()}
          onPrevious={vi.fn()}
          onQuit={vi.fn()}
        />
      </I18nextProvider>,
    );
    expect(document.querySelector("[data-tour-active]")).toBeNull();
    expect(
      screen.getByRole("dialog", { name: text.step1.title }),
    ).toBeInTheDocument();
  });
});
