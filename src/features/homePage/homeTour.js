/**
 * The guided tour of the home page (2.10). It explains the screen and changes
 * nothing: the screen is inert while it runs. Raise `version` after an
 * important change, so that the tour is offered again (VIS-10). The texts are
 * under "tours.home" in the translations. A step without a `target` describes
 * what is not on this screen: here, the page "More".
 */
export const HOME_TOUR = {
  id: "home",
  version: 1,
  textKey: "tours.home",
  steps: [{ target: "home-steps" }, { target: "home-free" }, { target: null }],
};
