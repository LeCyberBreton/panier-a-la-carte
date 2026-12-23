import { describe, expect, it } from "vitest";

import { draftOf, readMarks } from "./receiptDraft.js";

describe("reading the lines typed (PRX-21)", () => {
  it("keeps what is readable and says what is not", () => {
    const { marks, wrong } = readMarks({
      a: { kind: "repeated", times: "2", ticket: "" },
      b: { kind: "price", times: "", ticket: "2,99" },
      c: { kind: "absent", times: "", ticket: "" },
      d: { kind: "match", times: "", ticket: "" },
      e: { kind: "repeated", times: "1", ticket: "" },
      f: { kind: "price", times: "", ticket: "two" },
    });
    expect(marks).toEqual({
      a: { kind: "repeated", times: 2 },
      b: { kind: "price", ticketCents: 299 },
      c: { kind: "absent" },
    });
    expect(wrong).toEqual({ e: "errorTimes", f: "errorPrice" });
  });

  it("gives a saved check back to type again", () => {
    const decimal = (cents) => (cents / 100).toFixed(2).replace(".", ",");
    expect(
      draftOf({ b: { kind: "price", ticketCents: 299 } }, decimal),
    ).toEqual({ b: { kind: "price", times: "2", ticket: "2,99" } });
  });
});
