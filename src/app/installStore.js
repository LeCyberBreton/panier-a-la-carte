/**
 * Keeps the browser's install offer until the user asks for it.
 *
 * The browser sends `beforeinstallprompt` once, possibly before the screen is
 * drawn, so listening starts as soon as the store is created.
 * @param {EventTarget} target The window.
 */
export function createInstallStore(target) {
  let offer = null;
  const listeners = new Set();

  function change(next) {
    offer = next;
    listeners.forEach((listener) => listener());
  }

  target.addEventListener("beforeinstallprompt", (event) => {
    // Replaces the browser's own banner by our button.
    event.preventDefault();
    change(event);
  });
  target.addEventListener("appinstalled", () => change(null));

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => offer,
    /** Shows the browser's install dialog. An offer can only be used once. */
    async prompt() {
      const current = offer;
      if (!current) return;
      change(null);
      await current.prompt();
    },
  };
}

/** Used where the browser cannot install the app, and in tests. */
export const NO_INSTALL = {
  subscribe: () => () => {},
  getSnapshot: () => null,
  prompt: async () => {},
};
