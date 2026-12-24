/**
 * The guided tour of the shopping lists, the page before one list (2.10). It
 * explains the screen and changes nothing: the screen is inert while it
 * runs. Raise `version` after an important change, so that the tour is
 * offered again (VIS-10). The texts are under "tours.shoppingLists" in the
 * translations. A step without a `target` describes what may not be on the
 * screen: the lists themselves, which are not there at first, and what
 * is under "More".
 */
export const LISTS_TOUR = {
  id: "shopping-lists",
  version: 2,
  textKey: "tours.shoppingLists",
  steps: [{ target: "lists-new" }, { target: null }, { target: null }],
};
