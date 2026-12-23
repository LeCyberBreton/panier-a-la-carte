import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import Dexie from "dexie";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { catalogue } from "../data/catalogue/catalogue.js";
import { randomId } from "../data/records.js";
import { createI18n } from "../i18n/createI18n.js";
import { App } from "./App.jsx";
import { startStorage } from "./startStorage.js";

// Offline support needs a real browser.
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({ needRefresh: [false] }),
}));

let mode;
let storage;

beforeEach(async () => {
  mode = `test-${randomId()}`;
  storage = await startStorage({ mode });
  window.location.hash = "#/shopping";
});

afterEach(() => Dexie.delete(`pac-${mode}`));

const mount = (language = "en", hash = "#/ingredients") => {
  window.location.hash = hash;
  return render(
    <I18nextProvider i18n={createI18n(language)}>
      <App storage={storage} />
    </I18nextProvider>,
  );
};

const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
// The line that says how many ingredients are shown: the list has been read.
const counted = () => screen.findByText(/^\d+ ingr(é|e)dients?$/);
const search = (text) => type("Search for an ingredient", text);
const names = () =>
  within(screen.getByRole("list", { name: /catalogue/i }))
    .getAllByRole("link")
    .map((link) => link.textContent);

describe("the ingredient catalogue (lot 3)", () => {
  it("is reached from the shopping lists", async () => {
    mount("en", "#/shopping");
    fireEvent.click(
      await screen.findByRole("link", { name: /Ingredient catalogue/ }),
    );
    expect(
      await screen.findByRole("heading", { name: "Ingredient catalogue" }),
    ).toBeVisible();
    expect(await counted()).toHaveTextContent(
      `${catalogue.ingredients.length} ingredients`,
    );
  });

  it("says that the values are not validated by a professional (CAT-06)", async () => {
    mount();
    expect(
      await screen.findByText(/not validated by a health professional/),
    ).toBeVisible();
  });

  it("finds an ingredient without the accents or the plural (CAT-02)", async () => {
    mount("fr");
    await counted();
    type("Chercher un ingrédient", "OEUFS");
    expect(names()).toEqual([expect.stringContaining("œuf")]);
    type("Chercher un ingrédient", "epinard");
    expect(names()).toEqual([expect.stringContaining("épinards")]);
  });

  it("says when nothing matches and offers to add it", async () => {
    mount();
    await counted();
    search("zzzz");
    expect(screen.getByText(/No ingredient matches/)).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Add my own ingredient" }),
    ).toBeVisible();
  });
});

describe("the sheet of an ingredient (CAT-05)", () => {
  it("shows an ingredient without values as not evaluated, never as safe", async () => {
    mount("en", "#/ingredients/carrot");
    expect(
      await screen.findByRole("heading", { name: "carrot" }),
    ).toBeVisible();
    expect(screen.getByText("Not checked yet")).toBeVisible();
    const limits = screen.getByRole("list", { name: "Limits per serving" });
    expect(within(limits).getAllByText("Unknown")).toHaveLength(4);
    expect(screen.getByText("Saturated fat").nextSibling).toHaveTextContent(
      /0\.01 g per 100 g \(Anses\. 2020\. Ciqual .*food 20009.*read on 2026-12-06\)/,
    );
  });

  it("gives the estimated limits with their computation", async () => {
    mount("en", "#/ingredients/cow-milk");
    await screen.findByRole("heading", { name: "cow's milk" });
    const limits = screen.getByRole("list", { name: "Limits per serving" });
    expect(within(limits).getByText("Up to 23.8 g")).toBeVisible();
    expect(
      within(limits).getByText(
        /Computed: the cutoff per serve for lactose \(1\.00 g, any food; Varney J.*highest content found, 4\.2 g per 100 g \(Anses\. 2020\. Ciqual .*food 19023.*read on 2026-12-06/,
      ),
    ).toBeVisible();
    expect(within(limits).getAllByText("Unknown")).toHaveLength(5);
  });

  it("gives a fructan limit from the study, with its computation", async () => {
    mount("en", "#/ingredients/onion");
    await screen.findByRole("heading", { name: "onion" });
    const limits = screen.getByRole("list", { name: "Limits per serving" });
    expect(within(limits).getByText("Up to 10.1 g")).toBeVisible();
    expect(
      within(limits).getByText(
        /Computed: the cutoff per serve for oligosaccharides \(0\.20 g.*1\.97 g per 100 g \(Ferjancic B.*Table 1: Onion, g per 100 g fresh weight.*only fructans are counted/,
      ),
    ).toBeVisible();
  });

  it("gives the sorbitol of apple from the highest variety of the Australian table", async () => {
    mount("en", "#/ingredients/apple");
    await screen.findByRole("heading", { name: "apple" });
    const limits = screen.getByRole("list", { name: "Limits per serving" });
    expect(within(limits).getByText("Up to 40 g")).toBeVisible();
    expect(
      within(limits).getByText(
        /sorbitol \(0\.20 g.*highest content found, 0\.5 g per 100 g \(Food Standards Australia New Zealand.*F000086.*Also found: 0\.5 g.*0\.4 g.*0\.2 g/,
      ),
    ).toBeVisible();
  });

  it("gives the fructans of dried chickpeas, weighed before cooking", async () => {
    mount("en", "#/ingredients/dry-chickpeas");
    await screen.findByRole("heading", { name: "dried chickpeas" });
    const limits = screen.getByRole("list", { name: "Limits per serving" });
    expect(within(limits).getByText("Up to 17.6 g")).toBeVisible();
    expect(
      within(limits).getByText(/oligosaccharides \(0\.30 g.*F002881/),
    ).toBeVisible();
    expect(screen.getByText("Dry weight, before cooking")).toBeVisible();
  });

  it("keeps the higher fructan content of leek when two sources disagree", async () => {
    mount("en", "#/ingredients/leek");
    await screen.findByRole("heading", { name: "leek" });
    const limits = screen.getByRole("list", { name: "Limits per serving" });
    expect(within(limits).getByText("Up to 7.6 g")).toBeVisible();
    expect(
      within(limits).getByText(
        /highest content found, 2\.6 g per 100 g \(Food Standards Australia New Zealand.*F005164.*Also found: 0\.24 g.*higher content is kept/,
      ),
    ).toBeVisible();
  });

  it("says a sub-group is absent when the table gives it as zero", async () => {
    mount("en", "#/ingredients/olive-oil");
    await screen.findByRole("heading", { name: "olive oil" });
    const limits = screen.getByRole("list", { name: "Limits per serving" });
    expect(within(limits).getAllByText("No limit")).toHaveLength(2);
  });

  it("says that a saturated fat is unknown when the catalogue has none", async () => {
    mount("en", "#/ingredients/egg");
    await screen.findByRole("heading", { name: "egg" });
    expect(screen.getByText("Saturated fat").nextSibling).toHaveTextContent(
      "Unknown",
    );
  });

  it("says that an ingredient left the catalogue", async () => {
    mount("en", "#/ingredients/nothing-here");
    expect(
      await screen.findByText("This ingredient no longer exists."),
    ).toBeVisible();
  });
});

describe("correcting a limit (CAT-04, CAT-07)", () => {
  const edit = (group) => click(`Change the limit: ${group}`);

  it("keeps the correction, marks it, and can go back", async () => {
    mount("en", "#/ingredients/carrot");
    await screen.findByRole("heading", { name: "carrot" });
    edit("Fructans");
    type("Largest quantity per serving (g)", "12,5");
    click("Save");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await screen.findByText("Up to 12.5 g")).toBeVisible();
    expect(screen.getByText("Changed by you")).toBeVisible();
    const [record] = await storage.ingredients.all();
    expect(record).toMatchObject({
      baseId: "carrot",
      thresholds: { fructans: { limitG: 12.5 } },
    });

    click("Back to the catalogue value: Fructans");
    await waitFor(() => expect(screen.queryByText("Up to 12.5 g")).toBeNull());
    expect(await storage.ingredients.all()).toEqual([]);
  });

  it("accepts no limit at all, and refuses what is not a quantity", async () => {
    mount("en", "#/ingredients/carrot");
    await screen.findByRole("heading", { name: "carrot" });
    edit("Lactose");
    type("Largest quantity per serving (g)", "much");
    click("Save");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Write a quantity in grams",
    );
    fireEvent.click(screen.getByLabelText("No limit"));
    click("Save");
    expect(
      await screen.findByText("No limit", { selector: "span" }),
    ).toBeVisible();
  });

  it("is still there when the page is opened again", async () => {
    await storage.ingredients.setLimit(
      { origin: "catalogue", id: "carrot", customId: null },
      "gos",
      { limitG: 0 },
    );
    mount("en", "#/ingredients/carrot");
    expect(
      await screen.findByText("Any quantity goes over the limit"),
    ).toBeVisible();
  });
});

describe("adding an ingredient of one's own (CAT-03)", () => {
  async function add(name) {
    mount();
    await counted();
    click("Add my own ingredient");
    type("Name", name);
    click("Save");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  }

  it("adds it as not evaluated, in the language it was typed in", async () => {
    await add("Soupe maison");
    search("soupe");
    expect(names()).toEqual([expect.stringContaining("Soupe maison")]);
    expect(screen.getByText("Not checked yet")).toBeVisible();
    expect(screen.getByText("Added by you")).toBeVisible();
  });

  it("refuses an ingredient without a name", async () => {
    mount();
    await counted();
    click("Add my own ingredient");
    click("Save");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Give the ingredient a name.",
    );
    expect(await storage.ingredients.all()).toEqual([]);
  });

  it("asks for a weight only when the unit is a piece, and checks it", async () => {
    mount();
    await counted();
    click("Add my own ingredient");
    expect(screen.queryByLabelText(/Average weight/)).toBeNull();
    type("Base unit", "piece");
    type("Name", "Bun");
    type("Average weight of a piece (g, optional)", "zero");
    click("Save");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Write a number above zero",
    );
    type("Average weight of a piece (g, optional)", "60");
    click("Save");
    await waitFor(async () =>
      expect(await storage.ingredients.all()).toHaveLength(1),
    );
    expect((await storage.ingredients.all())[0]).toMatchObject({
      unit: "piece",
      pieceWeightG: 60,
    });
  });

  it("can be deleted and brought back (UX-02)", async () => {
    await add("Soupe maison");
    search("Soupe maison");
    fireEvent.click(await screen.findByRole("link", { name: /Soupe maison/ }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Delete this ingredient" }),
    );
    expect(await screen.findByText("“Soupe maison” is deleted.")).toBeVisible();
    click("Undo the deletion");
    expect(
      await screen.findByRole("heading", { name: "Soupe maison" }),
    ).toBeVisible();
  });
});

describe("the about section", () => {
  it("shows the version of the catalogue and the notice (LIC-07, SAN-04)", async () => {
    mount("en", "#/household/about");
    expect(
      await screen.findByText(
        `Ingredient catalogue: version ${catalogue.version}`,
      ),
    ).toBeVisible();
    expect(
      screen.getByText(/not validated by a health professional/),
    ).toBeVisible();
  });
});

describe("a long list, twenty at a time (LIS-01)", () => {
  it("shows the first ingredients, and the others on request", async () => {
    mount();
    await counted();
    expect(names()).toHaveLength(20);
    const more = () => screen.queryByRole("button", { name: /Show more/ });
    while (more()) {
      fireEvent.click(more());
    }
    expect(names()).toHaveLength(catalogue.ingredients.length);
  });

  it("keeps the way to add an ingredient within reach", async () => {
    mount();
    await counted();
    expect(
      screen.getByRole("button", { name: "Add my own ingredient" }),
    ).toBeVisible();
  });
});
