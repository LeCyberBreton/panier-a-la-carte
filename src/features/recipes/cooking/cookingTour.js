/**
 * The guided tour of the cooking mode (2.10), before its first step: nothing
 * is on the stove yet, and no timer can ring behind it. The steps without a
 * target describe the next screens. The texts are under "tours.cooking".
 */
export const COOKING_TOUR = {
  id: "cooking",
  version: 1,
  textKey: "tours.cooking",
  steps: [
    { target: "cooking-take" },
    { target: "cooking-begin" },
    { target: null },
    { target: null },
  ],
};
