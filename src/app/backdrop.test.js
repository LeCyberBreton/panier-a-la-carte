import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { backdropOf } from "./backdrop.js";
import { parseRoute } from "./route.js";

const FOLDER = join(import.meta.dirname, "../ui/backgrounds");
const of = (hash) => backdropOf(parseRoute(hash));

describe("backdropOf", () => {
  it("gives each page the background of its subject", () => {
    expect(of("#/shopping")).toBe("shopping");
    expect(of("#/shopping/abc")).toBe("shopping");
    expect(of("#/receive")).toBe("shopping");
    expect(of("#/menus/2026-12-07/list")).toBe("menus");
    expect(of("#/recipes/abc")).toBe("recipes");
    expect(of("#/household/someone")).toBe("household");
    expect(of("#/journal")).toBe("journal");
    expect(of("#/journal/landmarks")).toBe("journal");
  });

  it("has a background of their own for the catalogue, prices, checkout and data", () => {
    expect(of("#/ingredients/carrot")).toBe("catalogue");
    expect(of("#/trial")).toBe("catalogue");
    expect(of("#/prices/all")).toBe("prices");
    expect(of("#/recipes/backup")).toBe("data");
    expect(of("#/shopping/abc/receipt/def")).toBe("checkout");
  });

  it("keeps the store mode on a plain background (FND-06)", () => {
    expect(of("#/shopping/abc/store")).toBeNull();
  });
});

describe("the drawings of the backgrounds", () => {
  const drawings = readdirSync(FOLDER).filter((file) => file.endsWith(".svg"));

  it("exist for every background", () => {
    const names = ["shopping", "menus", "recipes", "household"];
    for (const name of [
      ...names,
      "catalogue",
      "prices",
      "data",
      "checkout",
      "journal",
    ]) {
      expect(drawings).toContain(`${name}.svg`);
    }
  });

  it("weigh 20 KB at most each (FND-08)", () => {
    for (const file of drawings) {
      expect(statSync(join(FOLDER, file)).size, file).toBeLessThanOrEqual(
        20 * 1024,
      );
    }
  });
});
