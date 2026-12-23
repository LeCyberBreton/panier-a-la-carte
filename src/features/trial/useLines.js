import { useRef, useState } from "react";

/**
 * The lines of a portion: what the person types, and the variant made by
 * replacing an ingredient (SUB-05). A replacement changes a copy of the lines:
 * the original ones are kept until the person goes back to them.
 * @param {string|null} startId An ingredient to start the portion with.
 */
export function useLines(startId) {
  const counterRef = useRef(1);
  const [lines, setLines] = useState(() =>
    startId ? [{ key: 0, id: startId, text: "" }] : [],
  );
  const [original, setOriginal] = useState(null);
  return {
    lines,
    isVariant: original !== null,
    add: (id) =>
      setLines([...lines, { key: counterRef.current++, id, text: "" }]),
    change: (key, text) =>
      setLines(lines.map((l) => (l.key === key ? { ...l, text } : l))),
    remove: (key) => setLines(lines.filter((line) => line.key !== key)),
    replace: (key, id, quantity) => {
      setOriginal(original ?? lines);
      setLines(
        lines.map((l) =>
          l.key === key ? { ...l, id, text: String(quantity) } : l,
        ),
      );
    },
    restore: () => {
      setLines(original);
      setOriginal(null);
    },
  };
}
