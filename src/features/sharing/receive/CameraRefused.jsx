import { useTranslation } from "react-i18next";

import { Button } from "../../../ui/components/Button.jsx";
import { EmptyState } from "../../../ui/components/EmptyState.jsx";
import { Camera, CameraOff } from "../../../ui/icons/index.js";

/**
 * Says that the camera cannot be used, and how to allow it. The file and the
 * text stay possible under it (NAV-02).
 * @param {{onRetry: () => void}} props
 */
export function CameraRefused({ onRetry }) {
  const { t } = useTranslation();
  return (
    <div role="alert">
      <EmptyState
        icon={CameraOff}
        action={
          <Button variant="primary" icon={Camera} onClick={onRetry}>
            {t("receive.refused.retry")}
          </Button>
        }
      >
        <strong>{t("receive.refused.title")}</strong>
        <br />
        {t("receive.refused.help")}
      </EmptyState>
      <p>{t("receive.refused.otherwise")}</p>
    </div>
  );
}
