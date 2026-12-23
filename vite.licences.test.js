import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  EXTRA_PACKAGES,
  noticesText,
  packageFolder,
  readPackage,
} from "./vite.licences.js";

const ROOT = import.meta.dirname;

describe("packageFolder", () => {
  it("finds the package of a bundled module", () => {
    expect(packageFolder("/app/node_modules/react/index.js")).toBe(
      "/app/node_modules/react",
    );
  });

  it("keeps the scope and the innermost package", () => {
    expect(
      packageFolder("/app/node_modules/a/node_modules/@b/c/lib/d.js"),
    ).toBe("/app/node_modules/a/node_modules/@b/c");
  });

  it("ignores the project's own modules and virtual ones", () => {
    expect(packageFolder("/app/src/main.jsx")).toBeNull();
    expect(packageFolder("\0virtual:pwa-register/react")).toBeNull();
  });
});

describe("readPackage", () => {
  it("reads the licence and the NOTICE of an Apache-2.0 package", () => {
    const dexie = readPackage(join(ROOT, "node_modules", "dexie"));
    expect(dexie.licence).toBe("Apache-2.0");
    expect(dexie.text).toMatch(/Apache License/);
    expect(dexie.notice).toMatch(/David Fahlander/);
  });

  it("finds a licence text for every package outside the bundle", () => {
    for (const name of EXTRA_PACKAGES) {
      expect(readPackage(join(ROOT, "node_modules", name)).text).toBeTruthy();
    }
  });
});

describe("noticesText", () => {
  it("lists the packages by name, with their texts and notices", () => {
    const text = noticesText([
      { name: "b", version: "2", licence: "MIT", text: "B text" },
      {
        name: "a",
        version: "1",
        licence: "Apache-2.0",
        text: "A",
        notice: "N",
      },
    ]);
    expect(text.indexOf("a 1 (Apache-2.0)")).toBeLessThan(
      text.indexOf("b 2 (MIT)"),
    );
    expect(text).toContain("NOTICE\n\nN");
    expect(text).toContain("B text");
  });
});
