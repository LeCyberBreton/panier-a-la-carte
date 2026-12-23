import { changeQuantity, deltaOf, makeContribution } from "./contributions.js";

// A line already taken stays as it is: what is added is a line of its own.
const TAKEN = ["taken", "replaced"];

const round = (value) => Math.round(value * 1000) / 1000;

function withContribution(host, contribution) {
  const others = host.contributions.filter(
    ({ sourceId }) => sourceId !== contribution.sourceId,
  );
  return [...others, contribution];
}

/** The line to buy for what a line already taken does not hold (FUS-14). */
function complement(host, quantity, unit, now, id) {
  return {
    ...host,
    id,
    quantity,
    unit,
    status: "todo",
    replacement: null,
    priceRecordIds: [],
    purchaseUpdatedAt: null,
    contributions: [],
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

// The unit typed differs from the unit held: the typed quantity replaces it.
function replaceWhole(host, incoming, choice, now) {
  const contribution = makeContribution({
    line: incoming,
    choice: "set",
    before: null,
    delta: 0,
    separate: false,
  });
  return {
    host: {
      ...host,
      quantity: choice.quantity,
      unit: choice.unit,
      contributions: withContribution(host, contribution),
      updatedAt: now,
    },
    extra: [],
  };
}

/**
 * Puts a received line with the line already held (FUS-11 to FUS-17). A line
 * already merged, received again in a newer version, is changed the way it was
 * first merged; after "set" it is put again as a duplicate.
 * @param {{line: object, choice: {mode: string, quantity?: number,
 *   unit?: string}, host: object, now: string, newId: () => string}} input
 *   The received line, what the user chose, the line held, the time, and a
 *   source of identifiers.
 * @returns {{host: object, extra: object[]}} The line held once changed, and
 *   the lines to add besides.
 */
export function resolveDuplicate({ line, choice, host, now, newId }) {
  const { incoming } = line;
  const previous = host.contributions.find((one) => one.sourceId === line.id);
  const replacing = Boolean(previous) && previous.choice !== "set";
  const mode = replacing ? previous.choice : choice.mode;
  if (mode === "set" && host.quantity !== null && choice.unit !== host.unit) {
    return replaceWhole(host, incoming, choice, now);
  }
  const before = replacing ? previous.before : host.quantity;
  const delta = deltaOf(mode, before, incoming.quantity, choice.quantity);
  const separate = replacing ? previous.separate : TAKEN.includes(host.status);
  const contribution = makeContribution({
    line: incoming,
    choice: mode,
    before,
    delta,
    separate,
  });
  const removed = replacing ? previous.delta : 0;
  const unit = mode === "set" ? choice.unit : (host.unit ?? incoming.unit);
  const next = {
    ...host,
    contributions: withContribution(host, contribution),
    updatedAt: now,
  };
  if (separate) {
    const amount = round(delta - removed);
    const extra =
      amount > 0 ? [complement(host, amount, unit, now, newId())] : [];
    return { host: next, extra };
  }
  const quantity = changeQuantity(host.quantity, removed, delta);
  return {
    host: { ...next, quantity, unit: quantity === null ? null : unit },
    extra: [],
  };
}
