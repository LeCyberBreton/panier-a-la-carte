import { describe, expect, it } from "vitest";

import { packList, unpackList } from "./packList.js";
import { sampleList } from "./sharedList.fixture.js";

const back = (file) => JSON.parse(unpackList(packList(file)));

describe("packList", () => {
  it("gives the same list back", () => {
    const file = sampleList(12);
    expect(back(file)).toEqual(file);
    expect(back(sampleList(1))).toEqual(sampleList(1));
  });

  it("takes far less room than the file", () => {
    const file = sampleList(30);
    const { ids, text } = packList(file);
    expect(text.length + ids.length * 16).toBeLessThan(
      JSON.stringify(file).length / 4,
    );
  });

  it("keeps texts that look like its own marks", () => {
    const file = sampleList(5);
    const labels = ["~1", "@z", "!", "'quote", "2026-12-24"];
    file.tables.shoppingItem.forEach((item, i) => (item.label = labels[i]));
    expect(back(file)).toEqual(file);
  });

  it("leaves out again a field that a record did not have", () => {
    const file = sampleList(3);
    delete file.tables.shoppingItem[1].ingredientId;
    delete file.tables.shoppingList[0].weekId;
    expect(back(file)).toEqual(file);
  });

  it("refuses a small text that would grow without end (JSN-10)", () => {
    const name = "a".repeat(40_000);
    const table = { count: 10_000, columns: [["name", [name]]] };
    const text = JSON.stringify([{}, [["store", table]]]);
    expect(() => unpackList({ ids: [], text })).toThrow("Too large");
  });

  it.each([
    ["not json", []],
    ['[{"a":"~5"},[]]', []],
    ['[{"a":"@?"},[]]', []],
    ['[{},[["store",{"count":1e9,"columns":[]}]]]', []],
    ['[{},[["store",{"columns":[]}]]]', []],
    ["null", []],
  ])("refuses %s", (text, ids) => {
    expect(() => unpackList({ ids, text })).toThrow();
  });
});
