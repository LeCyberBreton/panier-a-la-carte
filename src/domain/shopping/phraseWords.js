// The words that shape a phrase said or typed to add articles (CRS-16), as
// itemKey() leaves them: no capital, no accent.

const count = (words, from = 0) =>
  Object.fromEntries(
    words.split(" ").map((word, index) => [word, from + index]),
  );

const GRAMS = { unit: "g", factor: 1 };
const KILOS = { unit: "kg", factor: 1 };
const LITRES = { unit: "l", factor: 1 };
const PIECES = { unit: "piece", factor: 1 };
const BUNCHES = { unit: "bunch", factor: 1 };
const METRIC = {
  ...{ g: GRAMS, gr: GRAMS, gramme: GRAMS, gram: GRAMS },
  ...{ kg: KILOS, kilo: KILOS, kilogramme: KILOS, kilogram: KILOS },
  ...{ l: LITRES, litre: LITRES, liter: LITRES },
  ml: { unit: "ml", factor: 1 },
  cl: { unit: "ml", factor: 10 },
};

const set = (words) => new Set(words.split(" "));

/** By language: numbers, measures, and words with a role in the phrase. */
export const PHRASE_WORDS = {
  fr: {
    numbers: {
      ...count("un deux trois quatre cinq six sept huit neuf dix onze", 1),
      ...{ une: 1, douze: 12, treize: 13, quatorze: 14, quinze: 15 },
      ...{ seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40 },
      ...{ cinquante: 50, soixante: 60, cent: 100, cents: 100 },
    },
    half: "demi",
    units: {
      ...METRIC,
      livre: { unit: "g", factor: 500 },
      piece: PIECES,
      botte: BUNCHES,
      douzaine: { unit: "piece", factor: 12 },
      dizaine: { unit: "piece", factor: 10 },
    },
    // Between two articles.
    links: set("et puis ensuite plus"),
    // Before an article; they start a new one.
    articles: set("du des le la les l'"),
    // Between a quantity and its article.
    of: set("de d'"),
    // After one of them, "la" or a number goes on with the same article.
    keep: set("a au aux sur avec sans pour en par"),
    // Said around the articles.
    fillers: set(
      "il me nous faut faudrait ajoute ajouter achete acheter prendre prends je veux voudrais aussi alors euh peu encore quelques",
    ),
  },
  en: {
    numbers: {
      ...count("one two three four five six seven eight nine ten eleven", 1),
      ...{ a: 1, an: 1, twelve: 12, thirteen: 13, fourteen: 14 },
      ...{ fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18 },
      ...{ nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50 },
      ...{ sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 },
    },
    half: "half",
    units: {
      ...METRIC,
      lb: { unit: "g", factor: 454 },
      pound: { unit: "g", factor: 454 },
      piece: PIECES,
      bunch: BUNCHES,
      bunche: BUNCHES,
      dozen: { unit: "piece", factor: 12 },
    },
    links: set("and then plus also"),
    articles: set("the some"),
    of: set("of"),
    keep: set("in on with without for"),
    fillers: set("i we need want buy add get please also few more bit"),
  },
};
