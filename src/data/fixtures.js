/**
 * A clock for tests, one second later at each reading. What is made in a row
 * then has an order: with the real clock, two records of the same millisecond
 * have none.
 * @returns {() => string} The clock.
 */
export function tickingClock() {
  let time = Date.parse("2026-01-01T00:00:00.000Z");
  return () => {
    time += 1000;
    return new Date(time).toISOString();
  };
}
