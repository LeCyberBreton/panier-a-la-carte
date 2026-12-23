/** The pages of the navigation bar, from left to right. */
export const TABS = ["shopping", "menus", "recipes", "journal", "household"];

// A swipe starting this close to an edge is left to the system: it is the
// "back" gesture of the phone (px).
const EDGE = 24;
// The finger travels at least this far, or a fifth of the screen (px).
const MIN_DISTANCE = 72;
// Clearly sideways: at least twice as far across as up or down.
const RATIO = 2;

/**
 * Whether the screen of an address is the first screen of its page, where a
 * swipe changes page: a list, a recipe or a person stay put, so that a
 * gesture made by mistake loses nothing. A week of menus counts as the first
 * screen of the menus.
 * @param {string} hash The anchor of the address, such as "#/menus".
 * @returns {boolean} True on the first screen of a page of the bar.
 */
export function isTabRoot(hash) {
  const [page = "", id, mode] = hash.replace(/^#\/?/, "").split("/");
  if (page === "" || page === "shopping") {
    return !id;
  }
  if (page === "menus") {
    return !mode && (!id || /^\d{4}-\d{2}-\d{2}$/.test(id));
  }
  return TABS.includes(page) && !id;
}

/**
 * The page a swipe leads to: towards the left, the next page of the bar;
 * towards the right, the one before. Nothing for a short, slanted or edge
 * gesture, nor past the first or last page.
 * @param {{startX: number, dx: number, dy: number, width: number}} gesture
 *   Where the finger started, how far it went across and down, and the
 *   width of the screen, in px.
 * @param {string} page The page on show, one of TABS.
 * @returns {string|null} The page to show, or null.
 */
export function swipeTarget({ startX, dx, dy, width }, page) {
  const fromEdge = startX < EDGE || startX > width - EDGE;
  const far = Math.abs(dx) >= Math.max(MIN_DISTANCE, width / 5);
  const across = Math.abs(dx) >= RATIO * Math.abs(dy);
  if (fromEdge || !far || !across) {
    return null;
  }
  return TABS[TABS.indexOf(page) + (dx < 0 ? 1 : -1)] ?? null;
}
