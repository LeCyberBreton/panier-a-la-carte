import { catalogue } from "../../data/catalogue/catalogue.js";

/**
 * The citation of a source of the catalogue, or its identifier when the
 * catalogue does not list it.
 * @param {string} id The identifier of the source.
 * @returns {string} What to show to say where a value comes from.
 */
export const citationOf = (id) =>
  catalogue.sources.find((source) => source.id === id)?.citation ?? id;
