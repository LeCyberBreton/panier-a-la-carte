import { BottomSheet } from "../../../ui/BottomSheet.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { useRecipeTexts } from "../useRecipeTexts.js";

/**
 * Before leaving while a timer runs: it would not ring. Asked only then,
 * since a forgotten timer cannot be undone (UX-02).
 * @param {{onStay: () => void, onLeave: () => void}} props
 */
export function LeaveSheet({ onStay, onLeave }) {
  const { t } = useRecipeTexts();
  return (
    <BottomSheet title={t("recipes.cooking.leave.title")} onClose={onStay}>
      <p>{t("recipes.cooking.leave.note")}</p>
      <Button variant="primary" wide onClick={onStay}>
        {t("recipes.cooking.leave.stay")}
      </Button>
      <Button wide onClick={onLeave}>
        {t("recipes.cooking.leave.go")}
      </Button>
    </BottomSheet>
  );
}
