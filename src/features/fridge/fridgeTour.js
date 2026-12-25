/**
 * The guided tour of "What I have left" (2.10), on its first screen: the
 * foods to tick. The way to the dishes shows only once a food is ticked, so
 * its steps have no target. The texts are under "tours.fridge".
 */
export const FRIDGE_TOUR = {
  id: "fridge",
  version: 1,
  textKey: "tours.fridge",
  steps: [
    { target: "fridge-foods" },
    { target: "fridge-others" },
    { target: null },
    { target: null },
  ],
};
