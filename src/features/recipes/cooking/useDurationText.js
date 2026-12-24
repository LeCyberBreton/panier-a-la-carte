import { useRecipeTexts } from "../useRecipeTexts.js";

/**
 * Writes a time to wait in words: "20 minutes", "1 hour 30 minutes".
 * @returns {(seconds: number) => string}
 */
export function useDurationText() {
  const { t } = useRecipeTexts();
  return (seconds) =>
    [
      ["hours", Math.floor(seconds / 3600)],
      ["minutes", Math.floor(seconds / 60) % 60],
      ["seconds", seconds % 60],
    ]
      .filter(([, count]) => count > 0)
      .map(([unit, count]) => t(`recipes.cooking.${unit}`, { count }))
      .join(" ");
}
