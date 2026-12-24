import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BackLink } from "../../../ui/components/BackLink.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { ScanQrCode } from "../../../ui/icons/index.js";
import { Scanner } from "../codes/Scanner.jsx";
import { canScan } from "../codes/useScanner.js";
import { BriefPreview } from "./BriefPreview.jsx";
import { CameraRefused } from "./CameraRefused.jsx";
import { ReceiveOutcome } from "./ReceiveOutcome.jsx";
import { ReceivePreview } from "./ReceivePreview.jsx";
import styles from "./Receive.module.css";
import { SourceInput } from "./SourceInput.jsx";
import { useReceive } from "./useReceive.js";

// The ways to receive: the camera first, then a file or a text.
function Sources({ flow }) {
  const { t } = useTranslation();
  const { state } = flow;
  // On at once, unless there is something to say first; closed to use a file
  // instead; or refused.
  const [camera, setCamera] = useState(() =>
    canScan() && state.step === "idle" ? "on" : "closed",
  );
  if (camera === "on") {
    return (
      <Scanner
        onList={(bytes) => {
          setCamera("closed");
          flow.checkCodes(bytes);
        }}
        onRefused={() => setCamera("refused")}
        onFile={() => setCamera("closed")}
        onClose={() => {
          window.location.hash = "#/shopping";
        }}
      />
    );
  }
  const open = () => setCamera("on");
  return (
    <>
      <div role="status">
        <ReceiveOutcome state={state} />
      </div>
      {camera === "refused" && <CameraRefused onRetry={open} />}
      {camera === "closed" && canScan() && (
        <Button wide icon={ScanQrCode} onClick={open}>
          {t("receive.scan.start")}
        </Button>
      )}
      <SourceInput onFile={flow.checkFile} onText={flow.check} />
    </>
  );
}

function Undo({ flow }) {
  const { t } = useTranslation();
  return flow.canUndo ? (
    <button type="button" className={styles.button} onClick={flow.undo}>
      {t("receive.undo")}
    </button>
  ) : null;
}

/**
 * Receives a list sent from another phone (CRS-14): with the camera, or from
 * a file or a text. A list read with the camera opens at once when it is new
 * here; otherwise its changes are shown first (FUS-40).
 * @param {{backup: object, openList: (options: {listId: string,
 *   onUndo: () => void}) => import("react").ReactNode}} props The repository
 *   that reads and writes, and what shows the list just received.
 */
export function ReceiveScreen({ backup, openList }) {
  const { t } = useTranslation();
  const flow = useReceive(backup);
  const { state } = flow;
  const { step, brief } = state;
  if (step === "done" && brief) {
    return openList({ listId: state.target.id, onUndo: flow.undo });
  }
  return (
    <>
      <BackLink href="#/shopping">{t("shopping.back")}</BackLink>
      {step === "preview" && brief && (
        <BriefPreview
          preview={state}
          onMerge={flow.merge}
          onLines={() => flow.update({ brief: false })}
        />
      )}
      {!(step === "preview" && brief) && <h1>{t("receive.title")}</h1>}
      {step === "preview" && !brief && (
        <ReceivePreview
          preview={state}
          onChange={flow.update}
          onMerge={flow.merge}
          onCancel={flow.reset}
        />
      )}
      {step !== "preview" && (
        <>
          <Sources flow={flow} />
          <Undo flow={flow} />
        </>
      )}
    </>
  );
}
