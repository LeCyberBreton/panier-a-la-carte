/**
 * The guided tour of the menus (2.10): times, meals and guests, generation,
 * lock and change, shopping list, warning. It changes nothing: the screen is
 * inert while it runs. Raise `version` after an important change (VIS-10).
 * The texts are under "tours.menus" in the translations. A step without a
 * `target` describes what is not on this screen: the screen of a meal, and
 * the limits of the menus.
 */
export const MENUS_TOUR = {
  id: "menus",
  version: 3,
  textKey: "tours.menus",
  steps: [
    { target: "menus-times" },
    { target: "menus-days", example: true },
    { target: "menus-generate" },
    { target: null, example: true },
    { target: "menus-list" },
    { target: null },
  ],
};
