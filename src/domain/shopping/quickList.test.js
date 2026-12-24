import { describe, expect, it } from "vitest";

import { quickList } from "./quickList.js";

const list = (name, more = {}) => ({ id: name, name, state: "open", ...more });
const pick = (lists, empty = []) =>
  quickList(lists, (id) => empty.includes(id), "My list");

describe("a list in one tap (P12)", () => {
  it("has a name that no other list has", () => {
    expect(pick([])).toEqual({ list: null, name: "My list" });
    expect(pick([list("My list"), list("My list 2")]).name).toBe("My list 3");
  });

  it("is the one still empty, if any", () => {
    const second = list("My list 2");
    expect(pick([list("My list"), second], ["My list 2"]).list).toBe(second);
  });

  it("leaves alone a list named by hand, of a week, or closed", () => {
    for (const other of [
      list("My list for Sam"),
      list("My list", { weekId: "w1" }),
      list("My list", { state: "closed" }),
    ]) {
      expect(pick([other], [other.id]).list).toBeNull();
    }
  });
});
