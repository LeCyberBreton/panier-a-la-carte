import { parseCents } from "../../domain/prices/priceDraft.js";

/**
 * Turns what is typed for each line into marks the rules read, and says
 * which lines are not readable yet (PRX-21). A line left as it is matches
 * (C2).
 * @param {Record<string, {kind: string, times: string, ticket: string}>}
 *   draft What is typed, by item.
 * @returns {{marks: Record<string, object>, wrong: Record<string, string>}}
 */
export function readMarks(draft) {
  const marks = {};
  const wrong = {};
  for (const [id, line] of Object.entries(draft)) {
    if (line.kind === "repeated") {
      const times = Number(line.times);
      if (Number.isInteger(times) && times >= 2) {
        marks[id] = { kind: "repeated", times };
      } else {
        wrong[id] = "errorTimes";
      }
    } else if (line.kind === "price") {
      const ticketCents = parseCents(line.ticket ?? "");
      if (ticketCents === null) {
        wrong[id] = "errorPrice";
      } else {
        marks[id] = { kind: "price", ticketCents };
      }
    } else if (line.kind === "absent") {
      marks[id] = { kind: "absent" };
    }
  }
  return { marks, wrong };
}

/**
 * What a saved check gives back to type again.
 * @param {Record<string, object>} marks The marks of a saved check.
 * @param {(cents: number) => string} decimal How an amount is typed.
 */
export const draftOf = (marks, decimal) =>
  Object.fromEntries(
    Object.entries(marks).map(([id, mark]) => [
      id,
      {
        kind: mark.kind,
        times: String(mark.times ?? 2),
        ticket: mark.ticketCents === undefined ? "" : decimal(mark.ticketCents),
      },
    ]),
  );
